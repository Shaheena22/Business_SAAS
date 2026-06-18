const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true,
  },
  date: {
    type: Date,
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Leave', 'Half Day'],
    default: 'Present',
  },
  checkIn: {
    type: String, // format "HH:MM AM/PM"
  },
  checkOut: {
    type: String, // format "HH:MM AM/PM"
  },
}, {
  timestamps: true,
});

// Compound index to prevent duplicate attendance logs per employee per day
attendanceSchema.index({ employee: 1, date: 1, tenantId: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
