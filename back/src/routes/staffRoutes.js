const express = require('express');
const {
  getEmployees,
  createEmployee,
  updateEmployee,
  recordAttendance,
  getAttendance,
  requestLeave,
  getLeaves,
  updateLeaveStatus,
  createTask,
  getTasks,
  updateTaskStatus,
} = require('../controllers/staffController');
const { protect, tenantProtect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(tenantProtect);

// Employees
router.route('/employees')
  .get(getEmployees)
  .post(authorize('Admin', 'Manager'), createEmployee);

router.route('/employees/:id')
  .put(authorize('Admin', 'Manager'), updateEmployee);

// Attendance
router.route('/attendance')
  .get(getAttendance)
  .post(recordAttendance);

// Leaves
router.route('/leaves')
  .get(getLeaves)
  .post(requestLeave);

router.route('/leaves/:id')
  .put(authorize('Admin', 'Manager'), updateLeaveStatus);

// Tasks
router.route('/tasks')
  .get(getTasks)
  .post(authorize('Admin', 'Manager'), createTask);

router.route('/tasks/:id/status')
  .put(updateTaskStatus);

module.exports = router;
