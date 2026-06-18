const express = require('express');
const {
  getSalesReport,
  getInventoryReport,
  getCustomerReport,
  exportSalesCSV,
} = require('../controllers/reportsController');
const { protect, tenantProtect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(tenantProtect);

// All roles can view reports (read-only analytics)
router.get('/sales', authorize('Admin', 'Manager', 'Staff'), getSalesReport);
router.get('/inventory', authorize('Admin', 'Manager', 'Staff'), getInventoryReport);
router.get('/customers', authorize('Admin', 'Manager', 'Staff'), getCustomerReport);

// Export restricted to Admin/Manager
router.get('/export/sales', authorize('Admin', 'Manager'), exportSalesCSV);

module.exports = router;
