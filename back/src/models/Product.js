const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true,
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
  },
  name: {
    type: String,
    required: [true, 'Please add a product name'],
  },
  sku: {
    type: String,
    required: [true, 'Please add an SKU'],
  },
  barcode: {
    type: String,
  },
  description: {
    type: String,
  },
  category: {
    type: String,
  },
  brand: {
    type: String,
  },
  price: {
    type: Number,
    required: [true, 'Please add a selling price'],
  },
  costPrice: {
    type: Number,
    required: [true, 'Please add a cost price'],
  },
  gstRate: {
    type: Number,
    enum: [0, 5, 12, 18, 28],
    default: 0,
  },
  costGstRate: {
    type: Number,
    enum: [0, 5, 12, 18, 28],
    default: 0,
  },
  quantity: {
    type: Number,
    required: true,
    default: 0,
  },
  thresholdQuantity: {
    type: Number,
    required: true,
    default: 10,
  },
  images: [{
    type: String, // Cloudinary URLs
  }],
  status: {
    type: String,
    enum: ['Active', 'Draft', 'Archived'],
    default: 'Active',
  },
}, {
  timestamps: true,
});

productSchema.index({ sku: 1, tenantId: 1 }, { unique: true });

const inventoryLogSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  warehouseName: {
    type: String,
    required: true,
    default: 'Default Warehouse',
  },
  quantityChange: {
    type: Number,
    required: true,
  },
  type: {
    type: String,
    enum: ['purchase', 'sale', 'adjustment', 'return'],
    required: true,
  },
  notes: {
    type: String,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = {
  Product: mongoose.model('Product', productSchema),
  InventoryLog: mongoose.model('InventoryLog', inventoryLogSchema),
};
