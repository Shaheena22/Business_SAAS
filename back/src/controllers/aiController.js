const Order = require('../models/Order');
const Customer = require('../models/Customer');
const { Product, InventoryLog } = require('../models/Product');

// @desc    Predict Sales and Revenue trends (Linear regression simulation)
// @route   GET /api/v1/ai/forecast/sales
// @access  Private
exports.getSalesForecast = async (req, res) => {
  try {
    const query = { tenantId: req.tenantId, status: 'Confirmed' };
    if (req.user.role === 'Manager') {
      const mongoose = require('mongoose');
      query.salesPerson = new mongoose.Types.ObjectId(req.user._id);
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        const mongoose = require('mongoose');
        query.salesPerson = new mongoose.Types.ObjectId(employee.managerId);
      }
    }

    const orders = await Order.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          totalSales: { $sum: "$grandTotal" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    if (orders.length < 2) {
      return res.status(200).json({
        success: true,
        message: 'Insufficient history data for AI regression analysis',
        forecast: []
      });
    }

    // Simple Linear Regression algorithm (y = mx + c)
    const n = orders.length;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumXX = 0;

    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += orders[i].totalSales;
      sumXY += i * orders[i].totalSales;
      sumXX += i * i;
    }

    const m = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const c = (sumY - m * sumX) / n;

    // Project next 3 months
    const forecast = [];
    const lastDate = new Date(orders[n - 1]._id + "-02");
    
    for (let i = 1; i <= 3; i++) {
      const forecastVal = m * (n - 1 + i) + c;
      const forecastDate = new Date(lastDate);
      forecastDate.setMonth(lastDate.getMonth() + i);
      
      forecast.push({
        date: forecastDate.toISOString().substring(0, 7),
        predictedRevenue: Math.max(0, forecastVal),
        isPredicted: true
      });
    }

    res.status(200).json({
      success: true,
      historical: orders.map(o => ({ date: o._id, revenue: o.totalSales, isPredicted: false })),
      forecast
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Forecast stock exhaustion dates based on sales velocity
// @route   GET /api/v1/ai/forecast/inventory
// @access  Private
exports.getInventoryForecast = async (req, res) => {
  try {
    const products = await Product.find({ tenantId: req.tenantId, status: 'Active' });
    
    const forecasts = [];

    for (const prod of products) {
      // Find sales velocity in last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const query = {
        tenantId: req.tenantId,
        productId: prod._id,
        type: 'sale',
        createdAt: { $gte: thirtyDaysAgo }
      };
      if (req.user.role === 'Manager') {
        query.createdBy = req.user._id;
      } else if (req.user.role === 'Staff') {
        const Employee = require('../models/Employee');
        const employee = await Employee.findOne({ userId: req.user._id });
        if (employee && employee.managerId) {
          query.createdBy = employee.managerId;
        }
      }

      const logs = await InventoryLog.find(query);

      const totalSold = logs.reduce((acc, log) => acc + Math.abs(log.quantityChange), 0);
      const velocityPerDay = totalSold / 30;

      let daysRemaining = 'N/A';
      let restockDate = 'N/A';

      if (velocityPerDay > 0) {
        daysRemaining = Math.ceil(prod.quantity / velocityPerDay);
        const date = new Date();
        date.setDate(date.getDate() + daysRemaining);
        restockDate = date.toLocaleDateString();
      }

      forecasts.push({
        _id: prod._id,
        name: prod.name,
        sku: prod.sku,
        quantity: prod.quantity,
        velocityPerDay: parseFloat(velocityPerDay.toFixed(2)),
        daysRemaining,
        predictedRestockDate: restockDate,
        alertState: daysRemaining !== 'N/A' && daysRemaining <= 7 ? 'Critical' : 'Normal'
      });
    }

    res.status(200).json({
      success: true,
      data: forecasts
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Determine Customer churn rate
// @route   GET /api/v1/ai/churn
// @access  Private
exports.getCustomerChurn = async (req, res) => {
  try {
    const query = { tenantId: req.tenantId, isDeleted: { $ne: true } };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.managerId = employee.managerId;
      }
    }
    const customers = await Customer.find(query);
    
    const churnResults = [];
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    for (const cust of customers) {
      // Get last order date
      const orderQuery = { tenantId: req.tenantId, customer: cust._id };
      if (req.user.role === 'Manager') {
        orderQuery.salesPerson = req.user._id;
      } else if (req.user.role === 'Staff') {
        const Employee = require('../models/Employee');
        const employee = await Employee.findOne({ userId: req.user._id });
        if (employee && employee.managerId) {
          orderQuery.salesPerson = employee.managerId;
        }
      }
      const lastOrder = await Order.findOne(orderQuery)
        .sort({ createdAt: -1 });

      let status = 'Loyal';
      let lastActivityDate = cust.createdAt;

      if (lastOrder) {
        lastActivityDate = lastOrder.createdAt;
      }

      if (lastActivityDate < sixtyDaysAgo) {
        status = 'At Risk';
      }

      churnResults.push({
        customerId: cust._id,
        name: cust.name,
        email: cust.email,
        lastActivityDate,
        status,
        confidenceLevel: status === 'At Risk' ? 'High' : 'Medium'
      });
    }

    res.status(200).json({
      success: true,
      data: churnResults
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
