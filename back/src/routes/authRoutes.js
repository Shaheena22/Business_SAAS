const express = require('express');
const {
  register,
  login,
  createManager,
  refreshToken,
  verifyEmail,
  forgotPassword,
  resetPassword,
  logout,
  getMe,
  getManagers,
  updateManager,
  toggleManagerStatus,
  exportAndDeleteManager,
} = require('../controllers/authController');
const { protect, tenantProtect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/create-manager', protect, tenantProtect, authorize('Admin'), createManager);
router.post('/refresh', refreshToken);
router.get('/verify-email', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.get('/managers', protect, tenantProtect, authorize('Admin'), getManagers);
router.put('/managers/:id', protect, tenantProtect, authorize('Admin'), updateManager);
router.put('/managers/:id/status', protect, tenantProtect, authorize('Admin'), toggleManagerStatus);
router.delete('/managers/:id/export', protect, tenantProtect, authorize('Admin'), exportAndDeleteManager);

module.exports = router;
