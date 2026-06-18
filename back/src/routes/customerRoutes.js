const express = require('express');
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addCustomerNote,
  sendEmailToCustomer,
} = require('../controllers/customerController');
const { protect, tenantProtect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Apply auth protection to all customer routes
router.use(protect);
router.use(tenantProtect);

router.route('/')
  .get(getCustomers)
  .post(createCustomer);

router.route('/:id')
  .get(getCustomer)
  .put(updateCustomer)
  .delete(authorize('Admin', 'Manager'), deleteCustomer);

router.route('/:id/notes')
  .post(addCustomerNote);

router.route('/:id/send-email')
  .post(authorize('Admin', 'Manager', 'Staff'), sendEmailToCustomer);


module.exports = router;
