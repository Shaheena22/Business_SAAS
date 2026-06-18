const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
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
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // Optional, if they have a user login account
  },
  employeeCode: {
    type: String,
    required: true,
  },
  firstName: {
    type: String,
    required: [true, 'Please add a first name'],
  },
  lastName: {
    type: String,
    required: [true, 'Please add a last name'],
  },
  designation: {
    type: String,
    required: [true, 'Please add a designation'],
  },
  department: {
    type: String,
    required: [true, 'Please add a department'],
  },
  phone: {
    type: String,
  },
  email: {
    type: String,
  },
  salary: {
    type: Number,
    default: 0,
  },
  attendance: [{
    date: { type: Date, required: true },
    status: { type: String, enum: ['Present', 'Absent', 'Leave', 'Half Day'], default: 'Present' },
    checkIn: String, // Time string e.g., "09:00 AM"
    checkOut: String, // Time string e.g., "05:00 PM"
  }],
  leaves: [{
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    type: { type: String, enum: ['Casual', 'Sick', 'Annual'], default: 'Casual' },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    reason: String,
  }],
  tasks: [{
    title: { type: String, required: true },
    description: String,
    dueDate: Date,
    status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' },
  }],
  status: {
    type: String,
    enum: ['Active', 'Terminated', 'Suspended'],
    default: 'Active',
  },
}, {
  timestamps: true,
});

employeeSchema.index({ employeeCode: 1, tenantId: 1 }, { unique: true });

module.exports = mongoose.model('Employee', employeeSchema);
