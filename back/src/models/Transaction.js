const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  transactionId: {
    type: String,
    required: true,
  },
  transactionType: {
    type: String,
    enum: ['Sale', 'Purchase', 'Expense', 'Refund', 'Invoice Payment'],
    required: true,
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    // Can ref Order, Purchase, Expense, Invoice depending on transactionType
  },
  amount: {
    type: Number,
    required: true,
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Credit Card', 'Bank Transfer', 'UPI', 'Cheque', 'Other'],
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Success', 'Failed', 'Reversed'],
    default: 'Success',
  },
  initiatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  notes: String,
}, {
  timestamps: true,
});

// Unique index for transactionId per tenant
transactionSchema.index({ transactionId: 1, tenantId: 1 }, { unique: true });

module.exports = mongoose.model('Transaction', transactionSchema);
