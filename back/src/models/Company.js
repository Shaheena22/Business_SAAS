const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Company email is required'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  phone: {
    type: String,
    required: [true, 'Company phone is required'],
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
  logo: {
    type: String,
    default: 'no-photo.jpg',
  },
  settings: {
    currency: { type: String, default: 'USD' },
    dateFormat: { type: String, default: 'YYYY-MM-DD' },
    timezone: { type: String, default: 'UTC' },
  },
  status: {
    type: String,
    enum: ['Active', 'Suspended', 'Inactive'],
    default: 'Active',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Company', companySchema);
