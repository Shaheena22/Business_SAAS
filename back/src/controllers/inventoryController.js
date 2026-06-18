const { Product, InventoryLog } = require('../models/Product');
const Supplier = require('../models/Supplier');

// ==========================================
// PRODUCT CONTROLLERS
// ==========================================

// @desc    Get products for tenant
// @route   GET /api/v1/inventory/products
// @access  Private
exports.getProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', category, lowStock } = req.query;

    const query = { tenantId: req.tenantId, status: { $ne: 'Archived' } };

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
        { sku: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (lowStock === 'true') {
      // Find products where quantity <= thresholdQuantity
      query.$expr = { $lte: ['$quantity', '$thresholdQuantity'] };
    }

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: products,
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

// @desc    Get single product
// @route   GET /api/v1/inventory/products/:id
// @access  Private
exports.getProduct = async (req, res) => {
  try {
    const query = { _id: req.params.id, tenantId: req.tenantId, status: { $ne: 'Archived' } };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }
    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create product
// @route   POST /api/v1/inventory/products
// @access  Private
exports.createProduct = async (req, res) => {
  try {
    const { name, sku, barcode, description, category, brand, price, costPrice, quantity, thresholdQuantity, images, gstRate, costGstRate, managerId: reqManagerId, supplierId } = req.body;

    let managerId = reqManagerId || null;
    if (req.user.role === 'Manager') {
      managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        managerId = employee.managerId;
      }
    }

    // Check SKU unique per tenant
    const existing = await Product.findOne({ sku, tenantId: req.tenantId, status: { $ne: 'Archived' } });
    if (existing) {
      return res.status(400).json({ message: 'SKU already exists in your catalog' });
    }

    const product = await Product.create({
      tenantId: req.tenantId,
      managerId,
      name,
      sku,
      barcode,
      description,
      category,
      brand,
      price,
      costPrice,
      gstRate,
      costGstRate,
      quantity: quantity || 0,
      thresholdQuantity: thresholdQuantity || 10,
      images,
      supplier: supplierId || undefined
    });

    // Write initial inventory log if quantity > 0
    if (quantity && quantity > 0) {
      await InventoryLog.create({
        tenantId: req.tenantId,
        productId: product._id,
        quantityChange: quantity,
        type: 'purchase',
        notes: 'Initial inventory intake',
        createdBy: req.user._id
      });
    }

    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/v1/inventory/products/:id
// @access  Private
exports.updateProduct = async (req, res) => {
  try {
    const query = { _id: req.params.id, tenantId: req.tenantId, status: { $ne: 'Archived' } };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }
    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check SKU if changing
    if (req.body.sku && req.body.sku !== product.sku) {
      const skuQuery = { sku: req.body.sku, tenantId: req.tenantId, status: { $ne: 'Archived' } };
      const existing = await Product.findOne(skuQuery);
      if (existing) {
        return res.status(400).json({ message: 'SKU already exists in your catalog' });
      }
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: updated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete product (Archive)
// @route   DELETE /api/v1/inventory/products/:id
// @access  Private
exports.deleteProduct = async (req, res) => {
  try {
    const query = { _id: req.params.id, tenantId: req.tenantId, status: { $ne: 'Archived' } };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }
    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.status = 'Archived';
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product removed from catalog'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Adjust product stock level
// @route   POST /api/v1/inventory/adjust
// @access  Private
exports.adjustStock = async (req, res) => {
  try {
    const { productId, quantityChange, type, warehouseName, notes } = req.body;

    if (!productId || quantityChange === undefined || !type) {
      return res.status(400).json({ message: 'Please provide product ID, quantity change, and adjustment type' });
    }

    const query = { _id: productId, tenantId: req.tenantId, status: { $ne: 'Archived' } };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }
    const product = await Product.findOne(query);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Verify stock levels don't drop below 0
    const newQty = product.quantity + Number(quantityChange);
    if (newQty < 0) {
      return res.status(400).json({ message: 'Stock levels cannot drop below zero' });
    }

    // Update product quantity
    product.quantity = newQty;
    await product.save();

    // Create log
    const log = await InventoryLog.create({
      tenantId: req.tenantId,
      productId,
      warehouseName: warehouseName || 'Default Warehouse',
      quantityChange: Number(quantityChange),
      type,
      notes,
      createdBy: req.user._id
    });

    res.status(200).json({
      success: true,
      data: {
        product,
        log
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Inventory Logs
// @route   GET /api/v1/inventory/logs
// @access  Private
exports.getInventoryLogs = async (req, res) => {
  try {
    const query = { tenantId: req.tenantId };
    if (req.user.role === 'Manager') {
      query.createdBy = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.createdBy = employee.managerId;
      }
    }

    const logs = await InventoryLog.find(query)
      .populate('productId', 'name sku')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      data: logs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// SUPPLIER CONTROLLERS
// ==========================================

// @desc    Get suppliers
// @route   GET /api/v1/inventory/suppliers
// @access  Private
exports.getSuppliers = async (req, res) => {
  try {
    const query = { tenantId: req.tenantId };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }

    const suppliers = await Supplier.find(query).sort({ name: 1 });
    res.status(200).json({
      success: true,
      data: suppliers
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create supplier
// @route   POST /api/v1/inventory/suppliers
// @access  Private
exports.createSupplier = async (req, res) => {
  try {
    const { name, contactPerson, email, phone, address, gstNumber, outstandingBalance, managerId: reqManagerId } = req.body;

    let managerId = reqManagerId || null;
    if (req.user.role === 'Manager') {
      managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        managerId = employee.managerId;
      }
    }

    const supplier = await Supplier.create({
      tenantId: req.tenantId,
      managerId,
      name,
      contactPerson,
      email,
      phone,
      address,
      gstNumber,
      outstandingBalance
    });

    res.status(201).json({
      success: true,
      data: supplier
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update supplier
// @route   PUT /api/v1/inventory/suppliers/:id
// @access  Private
exports.updateSupplier = async (req, res) => {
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
    let supplier = await Supplier.findOne(query);

    if (!supplier) {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: supplier
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete supplier
// @route   DELETE /api/v1/inventory/suppliers/:id
// @access  Private
exports.deleteSupplier = async (req, res) => {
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
    const supplier = await Supplier.findOne(query);

    if (!supplier) {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    await Supplier.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Supplier deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
