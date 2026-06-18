const mongoose = require('mongoose');
const PDFDocument = require('pdfkit');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Customer = require('../models/Customer');
const Supplier = require('../models/Supplier');
const Purchase = require('../models/Purchase');
const Expense = require('../models/Expense');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');
const { Product, InventoryLog } = require('../models/Product');
const { sendPaymentReceiptEmail } = require('../services/emailService');

// ==========================================
// CUSTOMER PAYMENT TRANSACTION (ACID)
// ==========================================

// @desc    Record customer payment on invoice
// @route   POST /api/v1/finance/payments
// @access  Private
exports.createPayment = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { invoiceId, amountPaid, paymentMethod, referenceNumber, notes } = req.body;

    if (!invoiceId || !amountPaid || !paymentMethod) {
      throw new Error('Please provide invoice ID, amount paid, and payment method');
    }

    // 1. Get Invoice inside session
    const invoice = await Invoice.findOne({ _id: invoiceId, tenantId: req.tenantId }).session(session);
    if (!invoice) {
      throw new Error('Invoice not found');
    }

    // 2. Create Payment Record
    const payment = await Payment.create([{
      tenantId: req.tenantId,
      invoice: invoiceId,
      customer: invoice.customer,
      amountPaid: Number(amountPaid),
      paymentMethod,
      referenceNumber,
      notes
    }], { session });

    // 3. Update Invoice Status
    invoice.amountPaid += Number(amountPaid);
    if (invoice.amountPaid >= invoice.totalAmount) {
      invoice.status = 'Paid';
    } else {
      invoice.status = 'Partial';
    }
    await invoice.save({ session });

    // 4. Update Customer Outstanding Balance (Credit)
    const customer = await Customer.findOne({ _id: invoice.customer, tenantId: req.tenantId }).session(session);
    if (customer) {
      customer.balance -= Number(amountPaid);
      await customer.save({ session });
    }

    // 5. Create Transaction entry
    const transactionId = `PAY-${Date.now()}`;
    await Transaction.create([{
      tenantId: req.tenantId,
      transactionId,
      transactionType: 'Invoice Payment',
      referenceId: payment[0]._id,
      amount: Number(amountPaid),
      paymentMethod,
      status: 'Success',
      initiatedBy: req.user._id,
      notes: `Invoice Payment received for ${invoice.invoiceNumber}`
    }], { session });

    // 6. Create Audit Log
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const ipAddress = req.ip || req.connection.remoteAddress || '0.0.0.0';
    await AuditLog.create([{
      userId: req.user._id,
      userName: req.user.name,
      tenantId: req.tenantId,
      module: 'Finance',
      action: 'Payment',
      entityId: payment[0]._id,
      newValue: { amountPaid, invoiceNumber: invoice.invoiceNumber },
      ipAddress,
      userAgent
    }], { session });

    await session.commitTransaction();
    session.endSession();

    // Send Receipt Email
    try {
      // Re-fetch customer to get email if not populated
      const cust = await Customer.findById(invoice.customer);
      if (cust && cust.email) {
        await sendPaymentReceiptEmail(cust.email, cust.name, invoice.invoiceNumber, Number(amountPaid), paymentMethod, referenceNumber);
      }
    } catch (err) {
      console.error('Payment receipt email dispatch failed:', err.message);
    }

    res.status(201).json({
      success: true,
      data: payment[0]
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ success: false, message: error.message });
  }
};

// ==========================================
// INVENTORY PURCHASE TRANSACTION (ACID)
// ==========================================

// @desc    Record product purchase from supplier
// @route   POST /api/v1/finance/purchases
// @access  Private
exports.createPurchase = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { supplierId, items, paymentMethod = 'Bank Transfer', notes } = req.body;

    if (!supplierId || !items || items.length === 0) {
      throw new Error('Please provide supplier ID and purchase items');
    }

    // 1. Verify Supplier
    const supplier = await Supplier.findOne({ _id: supplierId, tenantId: req.tenantId }).session(session);
    if (!supplier) {
      throw new Error('Supplier not found');
    }

    let totalAmount = 0;
    let totalGST = 0;
    const processedItems = [];

    // 2. Process items, calculate prices, validate and add stock inside session
    for (const item of items) {
      const product = await Product.findOne({ _id: item.productId, tenantId: req.tenantId }).session(session);
      
      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      const itemCost = Number(item.costPrice) * Number(item.quantity);
      totalAmount += itemCost;

      const gstRate = product.costGstRate || 0;
      const itemGst = itemCost * (gstRate / 100);
      totalGST += itemGst;
      
      processedItems.push({
        product: product._id,
        quantity: Number(item.quantity),
        costPrice: Number(item.costPrice),
        gstRate: gstRate,
        gstAmount: itemGst
      });

      // Increase physical stock
      product.quantity += Number(item.quantity);
      await product.save({ session });

      // Write Inventory Intake Log
      await InventoryLog.create([{
        tenantId: req.tenantId,
        productId: product._id,
        quantityChange: Number(item.quantity),
        type: 'purchase',
        notes: `Supplier purchase intake`,
        createdBy: req.user._id
      }], { session });
    }

    // Generate Purchase Number
    const purchaseCount = await Purchase.countDocuments({ tenantId: req.tenantId }).session(session);
    const purchaseNumber = `PUR-${10000 + purchaseCount + 1}`;

    let managerId = null;
    if (req.user.role === 'Manager') {
      managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        managerId = employee.managerId;
      }
    }

    // 3. Create Purchase Document
    const purchase = await Purchase.create([{
      tenantId: req.tenantId,
      managerId,
      supplier: supplierId,
      purchaseNumber,
      items: processedItems,
      totalAmount,
      totalGST,
      status: 'Received'
    }], { session });

    // 4. Update Supplier outstanding balance
    supplier.outstandingBalance += totalAmount;
    await supplier.save({ session });

    // 5. Create Transaction Ledger entry
    const transactionId = `PUR-${Date.now()}`;
    await Transaction.create([{
      tenantId: req.tenantId,
      transactionId,
      transactionType: 'Purchase',
      referenceId: purchase[0]._id,
      amount: totalAmount,
      paymentMethod,
      status: 'Success',
      initiatedBy: req.user._id,
      notes: `Inventory Purchase from ${supplier.name}`
    }], { session });

    // 6. Write Audit Log
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const ipAddress = req.ip || req.connection.remoteAddress || '0.0.0.0';
    await AuditLog.create([{
      userId: req.user._id,
      userName: req.user.name,
      tenantId: req.tenantId,
      module: 'Inventory',
      action: 'Purchase',
      entityId: purchase[0]._id,
      newValue: { purchaseNumber, totalAmount },
      ipAddress,
      userAgent
    }], { session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      data: purchase[0]
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ success: false, message: error.message });
  }
};

// ==========================================
// INVOICE CONTROLLERS & PDF GENERATION
// ==========================================

// @desc    Get all invoices for tenant
// @route   GET /api/v1/finance/invoices
// @access  Private
exports.getInvoices = async (req, res) => {
  try {
    const query = { tenantId: req.tenantId };
    
    if (req.query.managerId && req.user.role === 'Admin') {
      query.managerId = req.query.managerId;
    } else if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }

    const invoices = await Invoice.find(query)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: invoices
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get invoice details
// @route   GET /api/v1/finance/invoices/:id
// @access  Private
exports.getInvoice = async (req, res) => {
  try {
    const query = { _id: req.params.id, tenantId: req.tenantId };
    
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }

    const invoice = await Invoice.findOne(query)
      .populate('customer', 'name email phone address gstNumber')
      .populate({
        path: 'order',
        populate: {
          path: 'items.product',
          select: 'name sku price'
        }
      });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.status(200).json({
      success: true,
      data: invoice
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Compile PDF invoice and stream it
// @route   GET /api/v1/finance/invoices/:id/pdf
// @access  Private
exports.downloadInvoicePDF = async (req, res) => {
  try {
    const query = { _id: req.params.id, tenantId: req.tenantId };
    
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }

    const invoice = await Invoice.findOne(query)
      .populate('customer', 'name email phone address gstNumber')
      .populate({
        path: 'order',
        populate: {
          path: 'items.product',
          select: 'name sku price'
        }
      });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Initialize PDF document
    const doc = new PDFDocument({ margin: 50 });

    // Set headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Invoice_${invoice.invoiceNumber}.pdf`);

    // Stream PDF directly to client
    doc.pipe(res);

    // Render Branding Header
    doc.fillColor('#4F46E5').fontSize(20).text('BUSINESS OPERATIONS HUB', 50, 50);
    doc.fillColor('#64748b').fontSize(10).text('Unified Corporate Platform', 50, 75);

    // Invoice Meta info
    doc.fillColor('#0f172a').fontSize(12).text(`INVOICE: ${invoice.invoiceNumber}`, 400, 50);
    doc.fontSize(10).text(`Issue Date: ${invoice.issueDate.toLocaleDateString()}`, 400, 70);
    doc.text(`Due Date: ${invoice.dueDate ? invoice.dueDate.toLocaleDateString() : 'N/A'}`, 400, 85);
    doc.text(`Status: ${invoice.status.toUpperCase()}`, 400, 100);

    doc.moveTo(50, 130).lineTo(550, 130).stroke('#e2e8f0');

    // Customer info
    doc.fontSize(12).text('BILL TO:', 50, 150);
    doc.fontSize(10).text(invoice.customer.name, 50, 170);
    doc.text(`Email: ${invoice.customer.email || 'N/A'}`, 50, 185);
    doc.text(`Phone: ${invoice.customer.phone}`, 50, 200);
    if (invoice.customer.gstNumber) {
      doc.text(`GSTIN: ${invoice.customer.gstNumber}`, 50, 215);
    }

    doc.moveTo(50, 240).lineTo(550, 240).stroke('#e2e8f0');

    // Items table header
    doc.fontSize(11).text('Product SKU', 50, 260);
    doc.text('Qty', 280, 260);
    doc.text('Original Price', 330, 260);
    doc.text('GST Amount', 420, 260);
    doc.text('Total Price', 500, 260);

    doc.moveTo(50, 280).lineTo(550, 280).stroke('#cbd5e1');

    let y = 295;
    if (invoice.order && invoice.order.items) {
      for (const item of invoice.order.items) {
        const product = item.product || { name: 'Unknown', sku: 'N/A' };
        doc.fontSize(9).text(product.name, 50, y);
        doc.text(item.quantity.toString(), 280, y);
        doc.text(`$${item.price.toFixed(2)}`, 330, y);
        
        const itemTax = item.gstAmount || (item.price * item.quantity * ((item.gstRate || 0) / 100));
        doc.text(`$${itemTax.toFixed(2)} (${item.gstRate || 0}%)`, 420, y);
        
        const itemTotal = (item.price * item.quantity) + itemTax;
        doc.text(`$${itemTotal.toFixed(2)}`, 500, y);
        y += 20;
      }
    }

    doc.moveTo(50, y).lineTo(550, y).stroke('#e2e8f0');
    y += 15;

    // Totals breakdown
    doc.fontSize(11).text('Summary', 350, y);
    y += 20;
    
    const subtotal = invoice.order ? invoice.order.totalAmount : invoice.totalAmount;
    const tax = invoice.order ? invoice.order.taxAmount : 0;
    const discount = invoice.order ? invoice.order.discount : 0;
    const grandTotal = invoice.order ? invoice.order.grandTotal : invoice.totalAmount;
    
    doc.fontSize(10).text(`Subtotal:`, 350, y);
    doc.text(`$${subtotal.toFixed(2)}`, 480, y);
    y += 15;
    
    if (discount > 0) {
      doc.text(`Discount:`, 350, y);
      doc.text(`-$${discount.toFixed(2)}`, 480, y);
      y += 15;
    }
    
    doc.text(`Total GST:`, 350, y);
    doc.text(`$${tax.toFixed(2)}`, 480, y);
    y += 15;

    doc.fontSize(12).fillColor('#4F46E5').text(`Total Due:`, 350, y);
    doc.text(`$${grandTotal.toFixed(2)}`, 480, y);
    y += 20;

    doc.fillColor('#0f172a').fontSize(10).text('Thank you for your business!', 50, y + 20, { align: 'center' });

    doc.end();
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get purchases with filters
// @route   GET /api/v1/finance/purchases
// @access  Private (Admin, Manager, Staff)
exports.getPurchases = async (req, res) => {
  try {
    const { startDate, endDate, managerId } = req.query;
    
    let query = { tenantId: req.tenantId };
    
    // Date filtering
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Role-based filtering
    if (req.user.role === 'Admin') {
      if (managerId) {
        query.managerId = managerId;
      }
    } else if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      } else {
        // Staff without a manager sees nothing or only specific?
        // Let's restrict if they have no manager.
        query.managerId = null; 
      }
    }

    const purchases = await require('../models/Purchase').find(query)
      .populate('supplier', 'name email phone')
      .populate('items.product', 'name sku')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: purchases.length,
      data: purchases
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ==========================================
// EXPENSE MANAGEMENT
// ==========================================

// @desc    Record new corporate expense
// @route   POST /api/v1/finance/expenses
// @access  Private
exports.createExpense = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { category, amount, description, receiptUrl } = req.body;

    if (!category || !amount) {
      throw new Error('Please provide category and amount');
    }

    const expense = await Expense.create([{
      tenantId: req.tenantId,
      category,
      amount: Number(amount),
      description,
      receiptUrl,
      recordedBy: req.user._id
    }], { session });

    // Record Transaction ledger entry
    await Transaction.create([{
      tenantId: req.tenantId,
      transactionId: `EXP-${Date.now()}`,
      transactionType: 'Expense',
      referenceId: expense[0]._id,
      amount: Number(amount),
      paymentMethod: 'Cash',
      status: 'Success',
      initiatedBy: req.user._id,
      notes: `Expense record: ${category}`
    }], { session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      data: expense[0]
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get expenses
// @route   GET /api/v1/finance/expenses
// @access  Private
exports.getExpenses = async (req, res) => {
  try {
    const query = { tenantId: req.tenantId };
    
    if (req.user.role === 'Manager') {
      query.recordedBy = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.recordedBy = employee.managerId;
      }
    }

    const expenses = await Expense.find(query).sort({ date: -1 });
    res.status(200).json({
      success: true,
      data: expenses
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// PROFIT ANALYSIS
// ==========================================

// @desc    Get profit margins summary
// @route   GET /api/v1/finance/profit-analysis
// @access  Private
exports.getProfitAnalysis = async (req, res) => {
  try {
    const { managerId, startDate, endDate } = req.query;
    
    let orderMatch = { tenantId: req.tenantId, status: { $in: ['Confirmed', 'Delivered'] } };
    let purchaseMatch = { tenantId: req.tenantId, status: 'Received' };
    let expenseMatch = { tenantId: req.tenantId };
    
    if (managerId && req.user.role === 'Admin') {
      orderMatch.salesPerson = new mongoose.Types.ObjectId(managerId);
      purchaseMatch.managerId = new mongoose.Types.ObjectId(managerId);
      // For purchases/expenses we might not have a direct link to manager if not recorded, but let's try if they have recordedBy/initiatedBy
      // As a simplification, if manager analytics is requested, we filter orders by manager.
    } else if (req.user.role === 'Manager') {
      orderMatch.salesPerson = new mongoose.Types.ObjectId(req.user._id);
      expenseMatch.recordedBy = new mongoose.Types.ObjectId(req.user._id);
      purchaseMatch.managerId = new mongoose.Types.ObjectId(req.user._id);
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        orderMatch.salesPerson = new mongoose.Types.ObjectId(employee.managerId);
        expenseMatch.recordedBy = new mongoose.Types.ObjectId(employee.managerId);
        purchaseMatch.managerId = new mongoose.Types.ObjectId(employee.managerId);
      }
    }

    if (startDate && endDate) {
      const dateFilter = { $gte: new Date(startDate), $lte: new Date(endDate) };
      orderMatch.createdAt = dateFilter;
      purchaseMatch.createdAt = dateFilter;
      expenseMatch.createdAt = dateFilter;
    }

    // Revenue & GST Received from Orders, and Unique Customers
    const sales = await require('../models/Order').aggregate([
      { $match: orderMatch },
      { $group: { 
          _id: null, 
          totalRevenue: { $sum: '$totalAmount' }, 
          totalGST: { $sum: '$taxAmount' }, 
          totalCOGS: { 
            $sum: { 
              $reduce: { 
                input: "$items", 
                initialValue: 0, 
                in: { $add: ["$$value", { $multiply: [{ $ifNull: ["$$this.costPrice", 0] }, { $ifNull: ["$$this.quantity", 0] }] }] } 
              } 
            } 
          },
          uniqueCustomers: { $addToSet: '$customer' }
        } 
      }
    ]);

    // Purchase Costs & GST Paid
    const purchases = await require('../models/Purchase').aggregate([
      { $match: purchaseMatch },
      { $group: { _id: null, totalCost: { $sum: '$totalAmount' }, totalGST: { $sum: '$totalGST' } } }
    ]);

    // Expenses
    const expenses = await require('../models/Expense').aggregate([
      { $match: expenseMatch },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const revenue = sales[0] ? sales[0].totalRevenue : 0;
    const gstReceived = sales[0] ? sales[0].totalGST : 0;
    const totalCustomers = sales[0] && sales[0].uniqueCustomers ? sales[0].uniqueCustomers.length : 0;
    const totalCOGS = sales[0] ? sales[0].totalCOGS : 0;
    
    // We use COGS (Cost of Goods Sold) for accurate net profit instead of total purchases
    const purchaseCost = purchases[0] ? purchases[0].totalCost : 0;
    const gstPaid = purchases[0] ? purchases[0].totalGST : 0;
    const expenseCost = expenses[0] ? expenses[0].total : 0;
    
    const netProfit = revenue - (totalCOGS + expenseCost);

    res.status(200).json({
      success: true,
      data: {
        revenue,
        purchaseCost, // still returning this for cashflow insights in UI
        cogs: totalCOGS,
        expenseCost,
        netProfit,
        profitMargin: revenue > 0 ? (netProfit / revenue) * 100 : 0,
        gstReceived,
        gstPaid,
        totalCustomers
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
