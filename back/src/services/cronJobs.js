const cron = require('node-cron');
const { Product } = require('../models/Product');
const Invoice = require('../models/Invoice');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Notification = require('../models/Notification');
const CronJobLog = require('../models/CronJobLog');
const AuditLog = require('../models/AuditLog');
const { sendPaymentReminderEmail, sendFollowUpEmail } = require('./emailService');
const Order = require('../models/Order');


// 1. Low Stock Scanning: Runs every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  console.log('[Cron Job] Executing Low Stock Checker...');
  try {
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$quantity', '$thresholdQuantity'] },
      status: 'Active'
    });

    let logged = 0;
    for (const prod of lowStockProducts) {
      // Check if alert notification was already created today to avoid spamming
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const existingNotif = await Notification.findOne({
        tenantId: prod.tenantId,
        type: 'Low Stock',
        message: { $regex: prod.sku },
        createdAt: { $gte: today }
      });

      if (!existingNotif) {
        // Create Notification
        await Notification.create({
          tenantId: prod.tenantId,
          title: 'Low Stock Alert',
          message: `Stock level for ${prod.name} (SKU: ${prod.sku}) has fallen to ${prod.quantity}. Threshold is ${prod.thresholdQuantity}.`,
          type: 'Low Stock'
        });

        // Create Audit Log
        await AuditLog.create({
          tenantId: prod.tenantId,
          module: 'Inventory',
          action: 'Alert',
          entityId: prod._id,
          newValue: { quantity: prod.quantity, message: 'Stock fell below threshold' }
        });

        // Log count
        logged++;
      }
    }

    await CronJobLog.create({
      jobName: 'Low Stock Scan',
      status: 'Success',
      details: `Scanned catalog. Generated ${logged} new alerts.`
    });
  } catch (error) {
    console.error('Low Stock Cron error:', error.message);
    await CronJobLog.create({
      jobName: 'Low Stock Scan',
      status: 'Failed',
      details: error.message
    });
  }
});

// 2. Overdue Invoice Reminders: Runs daily at 9:00 AM
cron.schedule('0 9 * * *', async () => {
  console.log('[Cron Job] Running Payment Reminder Scan...');
  try {
    const today = new Date();
    const unpaidInvoices = await Invoice.find({
      status: { $in: ['Draft', 'Sent', 'Partial'] },
      dueDate: { $lt: today }
    }).populate('customer');

    let reminded = 0;
    for (const inv of unpaidInvoices) {
      // Create alert notification
      await Notification.create({
        tenantId: inv.tenantId,
        title: 'Overdue Payment Reminder',
        message: `Invoice ${inv.invoiceNumber} for client "${inv.customer ? inv.customer.name : 'Unknown'}" remains unpaid after due date.`,
        type: 'Pending Payment'
      });
      // Send Official Email
      if (inv.customer && inv.customer.email) {
        try {
          await sendPaymentReminderEmail(inv.customer.email, inv.customer.name, inv.invoiceNumber, inv.totalAmount - inv.amountPaid, inv.dueDate);
        } catch (err) {
          console.error(`Failed to send payment reminder to ${inv.customer.email}:`, err.message);
        }
      }
      reminded++;
    }

    await CronJobLog.create({
      jobName: 'Payment Reminders',
      status: 'Success',
      details: `Dispatched notifications for ${reminded} overdue invoices.`
    });
  } catch (error) {
    console.error('Payment Reminders Cron error:', error.message);
    await CronJobLog.create({
      jobName: 'Payment Reminders',
      status: 'Failed',
      details: error.message
    });
  }
});

// 3. Attendance Marker: Runs at midnight (Marks yesterday's absent personnel)
cron.schedule('0 0 * * *', async () => {
  console.log('[Cron Job] Processing attendance rolls...');
  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const activeEmployees = await Employee.find({ status: 'Active' });

    let absentsLogged = 0;
    for (const emp of activeEmployees) {
      // Check if they checked in yesterday
      const loggedToday = await Attendance.findOne({
        employee: emp._id,
        date: yesterday,
        tenantId: emp.tenantId
      });

      if (!loggedToday) {
        // Auto mark absent
        await Attendance.create({
          tenantId: emp.tenantId,
          employee: emp._id,
          date: yesterday,
          status: 'Absent'
        });
        absentsLogged++;
      }
    }

    await CronJobLog.create({
      jobName: 'Attendance Scheduler',
      status: 'Success',
      details: `Attendance rolled. Marked ${absentsLogged} absent cases.`
    });
  } catch (error) {
    console.error('Attendance Marker Cron error:', error.message);
    await CronJobLog.create({
      jobName: 'Attendance Scheduler',
      status: 'Failed',
      details: error.message
    });
  }
});

// 4. Order Follow-up Reminders: Runs daily at 10:00 AM (Follows up on Pending/Confirmed orders > 48h old)
cron.schedule('0 10 * * *', async () => {
  console.log('[Cron Job] Running Order Follow-up Scan...');
  try {
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    
    const pendingOrders = await Order.find({
      status: { $in: ['Pending', 'Confirmed'] },
      createdAt: { $lt: twoDaysAgo }
    }).populate('customer');

    let followedUp = 0;
    for (const order of pendingOrders) {
      if (order.customer && order.customer.email) {
        try {
          await sendFollowUpEmail(order.customer.email, order.customer.name, order.orderNumber);
          followedUp++;
        } catch (err) {
          console.error(`Failed to send follow-up to ${order.customer.email}:`, err.message);
        }
      }
    }

    await CronJobLog.create({
      jobName: 'Order Follow-ups',
      status: 'Success',
      details: `Dispatched follow-up emails for ${followedUp} pending orders.`
    });
  } catch (error) {
    console.error('Order Follow-up Cron error:', error.message);
    await CronJobLog.create({
      jobName: 'Order Follow-ups',
      status: 'Failed',
      details: error.message
    });
  }
});
