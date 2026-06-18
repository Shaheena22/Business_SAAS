const express = require('express');
const { getNotifications, markAsRead } = require('../controllers/notificationController');
const { protect, tenantProtect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(tenantProtect);

router.get('/', getNotifications);
router.put('/:id/read', markAsRead);

module.exports = router;
