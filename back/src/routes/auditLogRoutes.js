const express = require('express');
const { getAuditLogs } = require('../controllers/auditLogController');
const { protect, tenantProtect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(tenantProtect);
router.use(authorize('Admin')); // Guard access strictly for Admins

router.get('/', getAuditLogs);

module.exports = router;
