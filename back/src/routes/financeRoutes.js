const express = require('express');
const {
  createPayment,
  createPurchase,
  getPurchases,
  getInvoices,
  getInvoice,
  downloadInvoicePDF,
  createExpense,
  getExpenses,
  getProfitAnalysis,
} = require('../controllers/financeController');
const { protect, tenantProtect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(tenantProtect);

// Write operations - Admin/Manager only
router.post('/payments', authorize('Admin', 'Manager'), createPayment);
router.post('/purchases', authorize('Admin', 'Manager'), createPurchase);
router.get('/purchases', authorize('Admin', 'Manager', 'Staff'), getPurchases);

// Invoices - all roles can read, only Admin/Manager can create
router.get('/invoices', authorize('Admin', 'Manager', 'Staff'), getInvoices);
router.get('/invoices/:id', authorize('Admin', 'Manager', 'Staff'), getInvoice);
router.get('/invoices/:id/pdf', authorize('Admin', 'Manager', 'Staff'), downloadInvoicePDF);

// Expenses - all roles can read/create
router.route('/expenses')
  .get(authorize('Admin', 'Manager', 'Staff'), getExpenses)
  .post(authorize('Admin', 'Manager'), createExpense);

// Profit analysis - all roles can view
router.get('/profit-analysis', authorize('Admin', 'Manager', 'Staff'), getProfitAnalysis);

module.exports = router;
