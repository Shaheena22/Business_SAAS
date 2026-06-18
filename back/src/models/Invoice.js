const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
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
  invoiceNumber: {
    type: String,
    required: true,
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
  },
  issueDate: {
    type: Date,
    default: Date.now,
  },
  dueDate: {
    type: Date,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  amountPaid: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['Draft', 'Sent', 'Paid', 'Partial', 'Overdue', 'Cancelled'],
    default: 'Draft',
  },
  pdfUrl: {
    type: String, // Path to generated PDF on S3/Cloudinary
  },
}, {
  timestamps: true,
});

// Unique index for Invoice Number per tenant
invoiceSchema.index({ invoiceNumber: 1, tenantId: 1 }, { unique: true });

module.exports = mongoose.model('Invoice', invoiceSchema);
