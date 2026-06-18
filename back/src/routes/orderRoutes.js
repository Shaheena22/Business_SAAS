const express = require('express');
const {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  processReturn,
} = require('../controllers/orderController');
const { protect, tenantProtect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(tenantProtect);

router.route('/')
  .get(getOrders)
  .post(createOrder);

router.route('/:id')
  .get(getOrder);

router.route('/:id/status')
  .put(updateOrderStatus);

router.route('/:id/return')
  .post(authorize('Admin', 'Manager'), processReturn);

module.exports = router;
