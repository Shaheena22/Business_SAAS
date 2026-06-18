const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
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
  name: {
    type: String,
    required: [true, 'Please add a customer name'],
  },
  email: {
    type: String,
  },
  phone: {
    type: String,
    required: [true, 'Please add a customer phone'],
  },
  whatsappNumber: {
    type: String,
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
  },
  gstNumber: {
    type: String,
  },
  type: {
    type: String,
    enum: ['Retail', 'Wholesale', 'Corporate'],
    default: 'Retail',
  },
  balance: {
    type: Number,
    default: 0,
  },
  notes: [{
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    text: String,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Customer', customerSchema);
