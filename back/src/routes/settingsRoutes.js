const express = require('express');
const { getCompanySettings, updateCompanySettings, getDbStatus } = require('../controllers/settingsController');
const { protect, tenantProtect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(tenantProtect);

router.get('/db-status', authorize('Admin'), getDbStatus);

router.route('/')
  .get(getCompanySettings)
  .put(authorize('Admin'), updateCompanySettings);

module.exports = router;
