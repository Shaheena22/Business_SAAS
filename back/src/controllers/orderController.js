const mongoose = require('mongoose');
const Order = require('../models/Order');
const { Product, InventoryLog } = require('../models/Product');
const Customer = require('../models/Customer');
const Invoice = require('../models/Invoice');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const { sendInvoiceEmail, sendOrderUpdateEmail } = require('../services/emailService');

// @desc    Get all orders for tenant
// @route   GET /api/v1/orders
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status, paymentStatus } = req.query;

    const query = { tenantId: req.tenantId };

    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (req.query.managerId && req.user.role === 'Admin') {
      query.salesPerson = req.query.managerId;
    } else if (req.user.role === 'Manager') {
      query.salesPerson = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.salesPerson = employee.managerId;
      }
    }

    if (search) {
      query.orderNumber = { $regex: search, $options: 'i' };
    }

    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: orders,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order details
// @route   GET /api/v1/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const query = { _id: req.params.id, tenantId: req.tenantId };
    if (req.user.role === 'Manager') {
      query.salesPerson = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.salesPerson = employee.managerId;
      }
    }
    const order = await Order.findOne(query)
      .populate('customer', 'name email phone address gstNumber')
      .populate('items.product', 'name sku price');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new order with ACID Mongoose Transactions
// @route   POST /api/v1/orders
// @access  Private
exports.createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { customerId, items, deliveryAddress, discount = 0, paymentMethod = 'Cash', notes } = req.body;

    if (!customerId || !items || items.length === 0) {
      throw new Error('Please provide customer ID and order items');
    }

    // 1. Verify Customer
    let customer = null;
    if (customerId !== 'anonymous') {
      customer = await Customer.findOne({ _id: customerId, tenantId: req.tenantId }).session(session);
      if (!customer) {
        throw new Error('Customer not found');
      }
    }

    let subtotal = 0;
    let taxAmount = 0;
    const processedItems = [];

    // 2. Process items, calculate prices, validate and deduct stock inside session
    for (const item of items) {
      const product = await Product.findOne({ _id: item.productId, tenantId: req.tenantId }).session(session);
      
      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      if (product.quantity < item.quantity) {
        throw new Error(`Insufficient stock for product "${product.name}". Remaining: ${product.quantity}`);
      }

      const itemSub = product.price * item.quantity;
      const gstRate = product.gstRate || 0;
      const itemTax = itemSub * (gstRate / 100);
      const itemCost = product.costPrice * item.quantity;
      const itemProfit = itemSub - itemCost;

      subtotal += itemSub;
      taxAmount += itemTax;

      processedItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price: product.price,
        costPrice: product.costPrice,
        gstRate: gstRate,
        gstAmount: itemTax,
        profit: itemProfit
      });

      // Deduct stock
      product.quantity -= item.quantity;
      await product.save({ session });

      // Write Inventory Log
      await InventoryLog.create([{
        tenantId: req.tenantId,
        productId: product._id,
        quantityChange: -item.quantity,
        type: 'sale',
        notes: `Order checkout`,
        createdBy: req.user._id
      }], { session });
    }

    const grandTotal = subtotal + taxAmount - discount;

    // Generate Order Number
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000)}`;

    // 3. Save Order
    const order = await Order.create([{
      tenantId: req.tenantId,
      orderNumber,
      customer: customerId === 'anonymous' ? null : customerId,
      items: processedItems,
      totalAmount: subtotal,
      taxAmount,
      discount,
      grandTotal,
      status: 'Confirmed',
      paymentStatus: 'Paid',
      salesPerson: (req.user.role === 'Admin' && req.body.managerId) ? req.body.managerId : req.user._id,
      notes
    }], { session });

    // Determine managerId for invoice
    let managerId = null;
    if (req.user.role === 'Manager') {
      managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id }).session(session);
      if (employee && employee.managerId) {
        managerId = employee.managerId;
      }
    } else if (req.user.role === 'Admin' && req.body.managerId) {
      managerId = req.body.managerId;
    }

    // 4. Generate Invoice
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000)}`;
    const invoice = await Invoice.create([{
      tenantId: req.tenantId,
      managerId,
      invoiceNumber,
      order: order[0]._id,
      customer: customerId === 'anonymous' ? null : customerId,
      issueDate: new Date(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      totalAmount: grandTotal,
      amountPaid: grandTotal,
      status: 'Paid'
    }], { session });

    // 5. Save Financial Transaction Ledger
    const transactionId = `TXN-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000)}`;
    await Transaction.create([{
      tenantId: req.tenantId,
      transactionId,
      transactionType: 'Sale',
      referenceId: order[0]._id,
      amount: grandTotal,
      paymentMethod,
      status: 'Success',
      initiatedBy: req.user._id,
      notes: `POS checkout payment for ${orderNumber}`
    }], { session });

    // 6. Create Notification
    await Notification.create([{
      tenantId: req.tenantId,
      title: 'New Order Placed',
      message: `Order ${orderNumber} for $${grandTotal.toFixed(2)} has been recorded.`,
      type: 'New Order'
    }], { session });

    // 7. Write Audit Log
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const ipAddress = req.ip || req.connection.remoteAddress || '0.0.0.0';
    await AuditLog.create([{
      userId: req.user._id,
      userName: req.user.name,
      tenantId: req.tenantId,
      module: 'Orders',
      action: 'Create',
      entityId: order[0]._id,
      newValue: { orderNumber, total: grandTotal },
      ipAddress,
      userAgent
    }], { session });

    // Commit Transaction
    await session.commitTransaction();
    session.endSession();

    // 8. Enqueue Async Communications (Outside Transaction Block)
    try {
      if (customer && customer.email) {
        await sendInvoiceEmail(customer.email, customer.name, invoiceNumber, grandTotal, null);
      }
    } catch (err) {
      console.error('Order communication dispatch failed:', err.message);
    }

    res.status(201).json({
      success: true,
      data: order[0],
      invoice: invoice[0]
    });
  } catch (error) {
    // Rollback changes on any failure
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/v1/orders/:id/status
// @access  Private
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Please provide status' });
    }

    const query = { _id: req.params.id, tenantId: req.tenantId };
    if (req.user.role === 'Manager') {
      query.salesPerson = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.salesPerson = employee.managerId;
      }
    }
    const order = await Order.findOne(query).populate('customer', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    await order.save();

    // Send automated email update
    if (order.customer && order.customer.email) {
      try {
        await sendOrderUpdateEmail(order.customer.email, order.customer.name, order.orderNumber, status);
      } catch (err) {
        console.error('Order update email dispatch failed:', err.message);
      }
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Process order return with rollback guarantees
// @route   POST /api/v1/orders/:id/return
// @access  Private
exports.processReturn = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const query = { _id: req.params.id, tenantId: req.tenantId };
    if (req.user.role === 'Manager') {
      query.salesPerson = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.salesPerson = employee.managerId;
      }
    }
    const order = await Order.findOne(query).session(session);
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status === 'Returned') {
      throw new Error('Order has already been returned');
    }

    // Restore stock levels for returned items inside session
    for (const item of order.items) {
      const product = await Product.findOne({ _id: item.product, tenantId: req.tenantId }).session(session);
      if (product) {
        product.quantity += item.quantity;
        await product.save({ session });

        // Write inventory log
        await InventoryLog.create([{
          tenantId: req.tenantId,
          productId: product._id,
          quantityChange: item.quantity,
          type: 'return',
          notes: `Return checkout for ${order.orderNumber}`,
          createdBy: req.user._id
        }], { session });
      }
    }

    order.status = 'Returned';
    order.paymentStatus = 'Refunded';
    await order.save({ session });

    // Create refund ledger item
    await Transaction.create([{
      tenantId: req.tenantId,
      transactionId: `REF-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      transactionType: 'Refund',
      referenceId: order._id,
      amount: order.grandTotal,
      paymentMethod: 'Cash',
      status: 'Success',
      initiatedBy: req.user._id,
      notes: `Refund for ${order.orderNumber}`
    }], { session });

    // Write Audit Log
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const ipAddress = req.ip || req.connection.remoteAddress || '0.0.0.0';
    await AuditLog.create([{
      userId: req.user._id,
      userName: req.user.name,
      tenantId: req.tenantId,
      module: 'Orders',
      action: 'Return',
      entityId: order._id,
      oldValue: { status: 'Confirmed' },
      newValue: { status: 'Returned' },
      ipAddress,
      userAgent
    }], { session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      success: true,
      message: 'Order return processed successfully and stock levels restored.'
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ success: false, message: error.message });
  }
};
