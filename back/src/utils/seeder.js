const { Product, InventoryLog } = require('../models/Product');
const Customer = require('../models/Customer');
const Supplier = require('../models/Supplier');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Task = require('../models/Task');
const Order = require('../models/Order');
const Invoice = require('../models/Invoice');
const Expense = require('../models/Expense');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const Purchase = require('../models/Purchase');

const seedTenantData = async (tenantId, adminUserId) => {
  try {
    // 1. Seed Products
    const productsData = [
      { tenantId, name: 'Blue Widgets', sku: 'SKU-WID-01', price: 25.00, costPrice: 15.00, quantity: 45, thresholdQuantity: 10, category: 'Hardware', brand: 'Gizmo' },
      { tenantId, name: 'Brass Fittings', sku: 'SKU-FIT-02', price: 12.50, costPrice: 6.00, quantity: 8, thresholdQuantity: 15, category: 'Hardware', brand: 'BrassCo' },
      { tenantId, name: 'Copper Tubes', sku: 'SKU-TUB-03', price: 40.00, costPrice: 22.00, quantity: 2, thresholdQuantity: 5, category: 'Plumbing', brand: 'CopperCo' },
      { tenantId, name: 'Thread Sealant', sku: 'SKU-SLT-04', price: 8.99, costPrice: 4.00, quantity: 50, thresholdQuantity: 8, category: 'Chemicals', brand: 'SealCorp' },
      { tenantId, name: 'Flange Bolts', sku: 'SKU-BLT-05', price: 1.50, costPrice: 0.50, quantity: 120, thresholdQuantity: 20, category: 'Hardware', brand: 'FastenerCo' },
    ];
    const seededProducts = await Product.insertMany(productsData);

    // Create Initial Inventory Logs for products
    for (const prod of seededProducts) {
      await InventoryLog.create({
        tenantId,
        productId: prod._id,
        quantityChange: prod.quantity,
        type: 'purchase',
        notes: 'Initial seed stock',
        createdBy: adminUserId,
      });
    }

    // 2. Seed Customers
    const customersData = [
      { tenantId, name: 'Apex Builders', email: 'billing@apexbuilders.com', phone: '+1 555-0199', type: 'Corporate', balance: 450.00, notes: [{ text: 'Prefers bank transfers.' }] },
      { tenantId, name: 'Sarah Connor', email: 'sconnor@cyberdyne.net', phone: '+1 555-0144', type: 'Retail', balance: 0.00, notes: [{ text: 'Cash payments only.' }] },
      { tenantId, name: 'Global Distributors', email: 'supply@globaldist.com', phone: '+1 555-0122', type: 'Wholesale', balance: 1200.00, notes: [{ text: 'Contact weekly.' }] },
      { tenantId, name: 'Marcus Wright', email: 'marcus@projectangel.org', phone: '+1 555-0188', type: 'Retail', balance: 0.00, notes: [{ text: 'Interested in bulk copper pipes.' }] },
    ];
    const seededCustomers = await Customer.insertMany(customersData);

    // 3. Seed Suppliers
    const suppliersData = [
      { tenantId, name: 'Industrial Parts Corp', contactPerson: 'John Doe', email: 'sales@indparts.com', phone: '+1 555-0900', outstandingBalance: 3200.00 },
      { tenantId, name: 'Metal Works Ltd', contactPerson: 'Jane Smith', email: 'orders@metalworks.com', phone: '+1 555-0911', outstandingBalance: 0.00 },
    ];
    const seededSuppliers = await Supplier.insertMany(suppliersData);

    // 4. Seed Employees
    const employeesData = [
      { tenantId, userId: adminUserId, employeeCode: 'EMP-01', firstName: 'David', lastName: 'Miller', designation: 'Sales Manager', department: 'Sales', phone: '+1 555-3211', email: 'david@bizhub.com', salary: 5000 },
      { tenantId, employeeCode: 'EMP-02', firstName: 'Alice', lastName: 'Cooper', designation: 'Inventory Clerk', department: 'Logistics', phone: '+1 555-3212', email: 'alice@bizhub.com', salary: 3500 },
      { tenantId, employeeCode: 'EMP-03', firstName: 'Robert', lastName: 'Chen', designation: 'Accountant', department: 'Finance', phone: '+1 555-3213', email: 'robert@bizhub.com', salary: 4200 },
    ];
    const seededEmployees = await Employee.insertMany(employeesData);

    // 5. Seed Attendance
    const today = new Date().toISOString().substring(0, 10);
    const attendanceData = [
      { tenantId, employee: seededEmployees[0]._id, date: new Date(today), status: 'Present', checkIn: '08:58 AM', checkOut: '05:02 PM' },
      { tenantId, employee: seededEmployees[1]._id, date: new Date(today), status: 'Present', checkIn: '09:05 AM', checkOut: '05:00 PM' },
      { tenantId, employee: seededEmployees[2]._id, date: new Date(today), status: 'Leave', checkIn: '', checkOut: '' },
    ];
    await Attendance.insertMany(attendanceData);

    // 6. Seed Leaves
    const leavesData = [
      { tenantId, employee: seededEmployees[2]._id, startDate: new Date(today), endDate: new Date(today), type: 'Sick', status: 'Approved', reason: 'Flu symptoms' },
      { tenantId, employee: seededEmployees[0]._id, startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), type: 'Casual', status: 'Pending', reason: 'Family event' },
    ];
    await Leave.insertMany(leavesData);

    // 7. Seed Tasks
    const tasksData = [
      { tenantId, assignedTo: seededEmployees[1]._id, title: 'Audit plumbing aisle', description: 'Re-tally copper pipe levels.', dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000), status: 'In Progress' },
      { tenantId, assignedTo: seededEmployees[0]._id, title: 'Follow up VIP leads', description: 'Contact Apex Builders about pending quotations.', dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), status: 'Pending' },
    ];
    await Task.insertMany(tasksData);

    // 8. Seed Invoices & Orders (1 mock Order & Invoice)
    const orderNumber = 'ORD-10001';
    const order = await Order.create({
      tenantId,
      orderNumber,
      customer: seededCustomers[0]._id,
      items: [
        { product: seededProducts[0]._id, name: seededProducts[0].name, quantity: 18, price: seededProducts[0].price, costPrice: seededProducts[0].costPrice }
      ],
      totalAmount: 450.00,
      taxAmount: 81.00, // 18%
      discount: 0,
      grandTotal: 531.00,
      status: 'Confirmed',
      paymentStatus: 'Paid',
      salesPerson: adminUserId,
    });

    const invoice = await Invoice.create({
      tenantId,
      invoiceNumber: 'INV-10001',
      order: order._id,
      customer: seededCustomers[0]._id,
      issueDate: new Date(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      totalAmount: 531.00,
      amountPaid: 531.00,
      status: 'Paid',
    });

    // 9. Seed Expenses
    const expensesData = [
      { tenantId, category: 'Utilities', amount: 350.00, date: new Date(), description: 'Power grid bill', recordedBy: adminUserId },
      { tenantId, category: 'Logistics', amount: 120.00, date: new Date(), description: 'Delivery van diesel refill', recordedBy: adminUserId },
    ];
    const seededExpenses = await Expense.insertMany(expensesData);

    // 10. Seed Financial Transactions
    const transactionsData = [
      { tenantId, transactionId: 'TXN-10001', transactionType: 'Sale', referenceId: order._id, amount: 531.00, paymentMethod: 'Cash', status: 'Success', initiatedBy: adminUserId },
      { tenantId, transactionId: 'EXP-10001', transactionType: 'Expense', referenceId: seededExpenses[0]._id, amount: 350.00, paymentMethod: 'Cash', status: 'Success', initiatedBy: adminUserId },
      { tenantId, transactionId: 'EXP-10002', transactionType: 'Expense', referenceId: seededExpenses[1]._id, amount: 120.00, paymentMethod: 'Cash', status: 'Success', initiatedBy: adminUserId },
    ];
    await Transaction.insertMany(transactionsData);

    // 11. Seed Audit Logs
    const auditLogsData = [
      { tenantId, userId: adminUserId, userName: 'Admin User', module: 'Auth', action: 'Login', ipAddress: '127.0.0.1', userAgent: 'System Seeder', newValue: { message: 'Seeded default account' } },
      { tenantId, userId: adminUserId, userName: 'Admin User', module: 'Inventory', action: 'Create', ipAddress: '127.0.0.1', userAgent: 'System Seeder', newValue: { message: 'Seeded catalog' } },
    ];
    await AuditLog.insertMany(auditLogsData);

    // 12. Seed WhatsApp Logs
    const whatsappLogsData = [
      { tenantId, recipientPhone: '+1 555-0199', messageText: 'Hi Apex Builders, invoice INV-10001 ($531.00) has been paid. Thank you!', direction: 'outbound', status: 'Read', messageId: 'wa_msg_12345' },
    ];
    await require('../models/WhatsAppLog').insertMany(whatsappLogsData);

    // 13. Seed Purchases
    const purchasesData = [
      {
        tenantId,
        managerId: adminUserId,
        supplier: seededSuppliers[0]._id,
        purchaseNumber: 'PUR-10001',
        items: [
          {
            product: seededProducts[0]._id,
            quantity: 20,
            costPrice: 15.00,
            gstRate: 5,
            gstAmount: 15.00
          }
        ],
        totalAmount: 315.00,
        status: 'Received'
      }
    ];
    await Purchase.insertMany(purchasesData);

    console.log(`Successfully seeded sample business ops hub tenant data for tenant ${tenantId}`);
  } catch (err) {
    console.error(`Failed to seed tenant data: ${err.message}`);
  }
};

module.exports = { seedTenantData };
