const express = require('express');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustStock,
  getInventoryLogs,
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require('../controllers/inventoryController');
const { protect, tenantProtect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(tenantProtect);

// Products — All roles can read, Admin/Manager/Staff can create & update, only Admin/Manager can delete
router.route('/products')
  .get(getProducts)
  .post(authorize('Admin', 'Manager', 'Staff'), createProduct);

router.route('/products/:id')
  .get(getProduct)
  .put(authorize('Admin', 'Manager', 'Staff'), updateProduct)
  .delete(authorize('Admin', 'Manager'), deleteProduct);

// Stock Adjustments — Admin/Manager only (financial impact)
router.post('/adjust', authorize('Admin', 'Manager'), adjustStock);
router.get('/logs', authorize('Admin', 'Manager', 'Staff'), getInventoryLogs);

// Suppliers — Admin/Manager/Staff can read, Admin/Manager can create/update/delete
router.route('/suppliers')
  .get(authorize('Admin', 'Manager', 'Staff'), getSuppliers)
  .post(authorize('Admin', 'Manager'), createSupplier);

router.route('/suppliers/:id')
  .put(authorize('Admin', 'Manager'), updateSupplier)
  .delete(authorize('Admin', 'Manager'), deleteSupplier);

module.exports = router;
