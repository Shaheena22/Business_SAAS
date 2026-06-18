const Customer = require('../models/Customer');
const AuditLog = require('../models/AuditLog');
const { sendCustomerNotificationEmail } = require('../services/emailService');

// @desc    Get all customers for tenant
// @route   GET /api/v1/customers
// @access  Private
exports.getCustomers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', segment, type } = req.query;
    
    // Construct query with tenant filter
    const query = { tenantId: req.tenantId, isDeleted: { $ne: true } };

    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    if (segment) {
      query.segment = segment;
    }

    if (type) {
      query.type = type;
    }

    const total = await Customer.countDocuments(query);
    const customers = await Customer.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: customers,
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

// @desc    Get single customer
// @route   GET /api/v1/customers/:id
// @access  Private
exports.getCustomer = async (req, res) => {
  try {
    const query = { _id: req.params.id, tenantId: req.tenantId, isDeleted: { $ne: true } };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }
    const customer = await Customer.findOne(query);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new customer
// @route   POST /api/v1/customers
// @access  Private
exports.createCustomer = async (req, res) => {
  try {
    const { name, email, phone, whatsappNumber, address, gstNumber, type, notes } = req.body;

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

    const customer = await Customer.create({
      tenantId: req.tenantId,
      managerId,
      name,
      email,
      phone,
      whatsappNumber,
      address,
      gstNumber,
      type,
      notes
    });

    res.status(201).json({
      success: true,
      data: customer
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update customer
// @route   PUT /api/v1/customers/:id
// @access  Private
exports.updateCustomer = async (req, res) => {
  try {
    const query = { _id: req.params.id, tenantId: req.tenantId, isDeleted: { $ne: true } };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }
    let customer = await Customer.findOne(query);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete customer (Soft Delete)
// @route   DELETE /api/v1/customers/:id
// @access  Private
exports.deleteCustomer = async (req, res) => {
  try {
    const query = { _id: req.params.id, tenantId: req.tenantId, isDeleted: { $ne: true } };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }
    const customer = await Customer.findOne(query);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    customer.isDeleted = true;
    customer.deletedAt = new Date();
    await customer.save();

    res.status(200).json({
      success: true,
      message: 'Customer removed successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add note to customer profile
// @route   POST /api/v1/customers/:id/notes
// @access  Private
exports.addCustomerNote = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: 'Note text is required' });
    }

    const query = { _id: req.params.id, tenantId: req.tenantId, isDeleted: { $ne: true } };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }
    const customer = await Customer.findOne(query);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const note = {
      authorId: req.user._id,
      text,
      createdAt: new Date()
    };

    customer.notes.push(note);
    await customer.save();

    res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send manual email to customer
// @route   POST /api/v1/customers/:id/send-email
// @access  Private
exports.sendEmailToCustomer = async (req, res) => {
  try {
    const { subject, message } = req.body;
    
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required' });
    }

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
    const customer = await Customer.findOne(query);
    
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    if (!customer.email) {
      return res.status(400).json({ message: 'Customer does not have an email address' });
    }

    // Dispatch the email
    await sendCustomerNotificationEmail(customer.email, customer.name, subject, message);

    // Log the communication in AuditLogs
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const ipAddress = req.ip || req.connection.remoteAddress || '0.0.0.0';
    await AuditLog.create({
      userId: req.user._id,
      userName: req.user.name,
      tenantId: req.tenantId,
      module: 'Communications',
      action: 'Send Email',
      entityId: customer._id,
      newValue: { subject },
      ipAddress,
      userAgent
    });

    res.status(200).json({
      success: true,
      message: 'Email successfully sent'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
