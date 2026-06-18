const mongoose = require('mongoose');

const cronJobLogSchema = new mongoose.Schema({
  jobName: {
    type: String,
    required: true,
    index: true,
  },
  runTime: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['Success', 'Failed'],
    required: true,
  },
  details: {
    type: String,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('CronJobLog', cronJobLogSchema);
