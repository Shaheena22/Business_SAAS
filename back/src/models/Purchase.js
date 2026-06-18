const mongoose = require('mongoose');

const purchaseItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  costPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  gstRate: {
    type: Number,
    enum: [0, 5, 12, 18, 28],
    default: 0,
  },
  gstAmount: {
    type: Number,
    default: 0,
  },
}, { _id: false });

const purchaseSchema = new mongoose.Schema({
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
    required: true,
  },
  purchaseNumber: {
    type: String,
    required: true,
  },
  items: [purchaseItemSchema],
  totalAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  totalGST: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['Pending', 'Received', 'Cancelled'],
    default: 'Pending',
  },
}, {
  timestamps: true,
});

// Compound index for Purchase Number per tenant
purchaseSchema.index({ purchaseNumber: 1, tenantId: 1 }, { unique: true });

module.exports = mongoose.model('Purchase', purchaseSchema);
