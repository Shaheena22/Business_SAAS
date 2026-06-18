const express = require('express');
const { getSalesForecast, getInventoryForecast, getCustomerChurn } = require('../controllers/aiController');
const { protect, tenantProtect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(tenantProtect);
router.use(authorize('Admin', 'Manager'));

router.get('/forecast/sales', getSalesForecast);
router.get('/forecast/inventory', getInventoryForecast);
router.get('/churn', getCustomerChurn);

module.exports = router;
