require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./src/config/db');

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Start Cron Schedulers
require('./src/services/cronJobs');

// Routes
app.use('/api/v1/auth', require('./src/routes/authRoutes'));
app.use('/api/v1/customers', require('./src/routes/customerRoutes'));
app.use('/api/v1/orders', require('./src/routes/orderRoutes'));
app.use('/api/v1/inventory', require('./src/routes/inventoryRoutes'));
app.use('/api/v1/staff', require('./src/routes/staffRoutes'));
app.use('/api/v1/finance', require('./src/routes/financeRoutes'));
app.use('/api/v1/reports', require('./src/routes/reportsRoutes'));
app.use('/api/v1/settings', require('./src/routes/settingsRoutes'));
app.use('/api/v1/notifications', require('./src/routes/notificationRoutes'));
app.use('/api/v1/ai', require('./src/routes/aiRoutes'));
app.use('/api/v1/audit-logs', require('./src/routes/auditLogRoutes'));

// Basic Route
app.get('/', (req, res) => {
  res.json({ message: 'Business Operations Hub API is running...' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
