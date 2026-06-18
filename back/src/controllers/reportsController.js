const Order = require('../models/Order');
const Customer = require('../models/Customer');
const { Product } = require('../models/Product');
const Attendance = require('../models/Attendance');

// @desc    Get sales analytics
// @route   GET /api/v1/reports/sales
// @access  Private
exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const query = { tenantId: req.tenantId, status: { $ne: 'Cancelled' } };
    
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

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const sales = await Order.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$grandTotal" },
          ordersCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const kpis = await Order.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$grandTotal" },
          avgOrderValue: { $avg: "$grandTotal" },
          totalOrders: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        chartData: sales,
        summary: kpis[0] || { totalRevenue: 0, avgOrderValue: 0, totalOrders: 0 }
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get stock inventory analytics
// @route   GET /api/v1/reports/inventory
// @access  Private
exports.getInventoryReport = async (req, res) => {
  try {
    const totals = await Product.aggregate([
      { $match: { tenantId: req.tenantId, status: { $ne: 'Archived' } } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          inventoryValue: { $sum: { $multiply: ['$quantity', '$costPrice'] } }
        }
      }
    ]);

    const lowStockCount = await Product.countDocuments({
      tenantId: req.tenantId,
      status: 'Active',
      $expr: { $lte: ['$quantity', '$thresholdQuantity'] }
    });

    res.status(200).json({
      success: true,
      data: {
        totalProducts: totals[0] ? totals[0].totalProducts : 0,
        totalQuantity: totals[0] ? totals[0].totalQuantity : 0,
        inventoryValue: totals[0] ? totals[0].inventoryValue : 0,
        lowStockCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get customer analytics
// @route   GET /api/v1/reports/customers
// @access  Private
exports.getCustomerReport = async (req, res) => {
  try {
    const query = { tenantId: req.tenantId, isDeleted: { $ne: true } };
    if (req.user.role === 'Manager') {
      const mongoose = require('mongoose');
      query.managerId = new mongoose.Types.ObjectId(req.user._id);
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        const mongoose = require('mongoose');
        query.managerId = new mongoose.Types.ObjectId(employee.managerId);
      }
    }

    const totalCustomers = await Customer.countDocuments(query);
    
    const segmentCount = await Customer.aggregate([
      { $match: query },
      { $group: { _id: '$segment', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalCustomers,
        segments: segmentCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Export Sales Report to CSV
// @route   GET /api/v1/reports/export/sales
// @access  Private
exports.exportSalesCSV = async (req, res) => {
  try {
    const query = { tenantId: req.tenantId };
    if (req.user.role === 'Manager') {
      query.salesPerson = req.user._id;
    } else if (req.user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employee = await Employee.findOne({ userId: req.user._id });
      if (employee && employee.managerId) {
        query.salesPerson = employee.managerId;
      }
    }

    const orders = await Order.find(query).populate('customer', 'name');

    // Create CSV headers
    let csv = 'Order Number,Customer,Total Amount,GST Tax,Discount,Grand Total,Status,Date\r\n';

    for (const order of orders) {
      csv += `${order.orderNumber},"${order.customer ? order.customer.name : 'Walk-in'}",$${order.totalAmount.toFixed(2)},$${order.taxAmount.toFixed(2)},$${order.discount.toFixed(2)},$${order.grandTotal.toFixed(2)},${order.status},${order.createdAt.toLocaleDateString()}\r\n`;
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=sales_report.csv');
    res.status(200).send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
