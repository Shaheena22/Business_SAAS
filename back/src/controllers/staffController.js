const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Task = require('../models/Task');
const User = require('../models/User');

// ==========================================
// EMPLOYEE RECORDS
// ==========================================

// @desc    Get employees for tenant
// @route   GET /api/v1/staff/employees
// @access  Private
exports.getEmployees = async (req, res) => {
  try {
    const projection = req.user.role === 'Staff' ? { salary: 0 } : {};
    const query = { tenantId: req.tenantId, status: { $ne: 'Terminated' } };
    
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const currentEmployee = await Employee.findOne({ userId: req.user._id });
      if (currentEmployee && currentEmployee.managerId) {
        query.managerId = currentEmployee.managerId;
      }
    }

    const employees = await Employee.find(query, projection);
    res.status(200).json({
      success: true,
      data: employees
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create employee record
// @route   POST /api/v1/staff/employees
// @access  Private
exports.createEmployee = async (req, res) => {
  try {
    const { firstName, lastName, employeeCode, designation, department, phone, email, salary, password } = req.body;

    const existing = await Employee.findOne({ employeeCode, tenantId: req.tenantId });
    if (existing) {
      return res.status(400).json({ message: 'Employee code already exists' });
    }

    let linkedUserId = null;
    if (email && password) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'A user account with this email already exists' });
      }

      const newUser = await User.create({
        tenantId: req.tenantId,
        name: `${firstName} ${lastName}`,
        email,
        password,
        role: 'Staff',
        isEmailVerified: true
      });
      linkedUserId = newUser._id;
    }

    let managerId = null;
    if (req.user.role === 'Manager') {
      managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const currentEmployee = await Employee.findOne({ userId: req.user._id });
      if (currentEmployee && currentEmployee.managerId) {
        managerId = currentEmployee.managerId;
      }
    }

    const employee = await Employee.create({
      tenantId: req.tenantId,
      userId: linkedUserId,
      managerId,
      firstName,
      lastName,
      employeeCode,
      designation,
      department,
      phone,
      email,
      salary
    });

    res.status(201).json({
      success: true,
      data: employee
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update employee
// @route   PUT /api/v1/staff/employees/:id
// @access  Private
exports.updateEmployee = async (req, res) => {
  try {
    const query = { _id: req.params.id, tenantId: req.tenantId };
    if (req.user.role === 'Manager') {
      query.managerId = req.user._id;
    } else if (req.user.role === 'Staff') {
      const currentEmployee = await Employee.findOne({ userId: req.user._id });
      if (currentEmployee && currentEmployee.managerId) {
        query.managerId = currentEmployee.managerId;
      }
    }
    let employee = await Employee.findOne(query);

    if (!employee) {
      return res.status(404).json({ message: 'Employee record not found' });
    }

    employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: employee
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// ATTENDANCE TRACKING
// ==========================================

// @desc    Check-in or Check-out attendance
// @route   POST /api/v1/staff/attendance
// @access  Private
exports.recordAttendance = async (req, res) => {
  try {
    const { employeeId, type, timeString } = req.body; // type: 'checkIn' or 'checkOut'

    if (!employeeId || !type || !timeString) {
      return res.status(400).json({ message: 'Please provide employee ID, punch type, and timestamp string' });
    }

    if (req.user.role === 'Staff') {
      const currentEmployee = await Employee.findOne({ userId: req.user._id });
      if (!currentEmployee || currentEmployee._id.toString() !== employeeId) {
        return res.status(403).json({ message: 'Not authorized to record attendance for this employee' });
      }
    } else if (req.user.role === 'Manager') {
      const employee = await Employee.findOne({ _id: employeeId, tenantId: req.tenantId, managerId: req.user._id });
      if (!employee) {
        return res.status(403).json({ message: 'Not authorized to record attendance for this employee' });
      }
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let attLog = await Attendance.findOne({
      employee: employeeId,
      date: today,
      tenantId: req.tenantId
    });

    if (!attLog) {
      if (type === 'checkOut') {
        return res.status(400).json({ message: 'Cannot checkout without checking in first' });
      }
      attLog = await Attendance.create({
        tenantId: req.tenantId,
        employee: employeeId,
        date: today,
        status: 'Present',
        checkIn: timeString
      });
    } else {
      if (type === 'checkIn') {
        return res.status(400).json({ message: 'Already checked in for today' });
      }
      attLog.checkOut = timeString;
      await attLog.save();
    }

    res.status(200).json({
      success: true,
      data: attLog
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance records
// @route   GET /api/v1/staff/attendance
// @access  Private
exports.getAttendance = async (req, res) => {
  try {
    const query = { tenantId: req.tenantId };
    if (req.user.role === 'Manager') {
      const employeeIds = await Employee.find({ tenantId: req.tenantId, managerId: req.user._id }).distinct('_id');
      query.employee = { $in: employeeIds };
    } else if (req.user.role === 'Staff') {
      const currentEmployee = await Employee.findOne({ userId: req.user._id });
      query.employee = currentEmployee ? currentEmployee._id : null;
    }

    const records = await Attendance.find(query)
      .populate('employee', 'firstName lastName employeeCode')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: records
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// LEAVE MANAGEMENT
// ==========================================

// @desc    Submit leave application
// @route   POST /api/v1/staff/leaves
// @access  Private
exports.requestLeave = async (req, res) => {
  try {
    let { employeeId, startDate, endDate, type, reason } = req.body;

    if (req.user.role === 'Staff') {
      const employee = await Employee.findOne({ userId: req.user._id, tenantId: req.tenantId });
      if (!employee) {
        return res.status(400).json({ message: 'No employee profile linked to your user account.' });
      }
      employeeId = employee._id;
    } else if (req.user.role === 'Manager') {
      const isMyEmployee = await Employee.findOne({ _id: employeeId, tenantId: req.tenantId, managerId: req.user._id });
      if (!isMyEmployee && employeeId !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to request leave for this employee' });
      }
    }

    const leave = await Leave.create({
      tenantId: req.tenantId,
      employee: employeeId,
      startDate,
      endDate,
      type,
      reason
    });

    res.status(201).json({
      success: true,
      data: leave
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all leave requests
// @route   GET /api/v1/staff/leaves
// @access  Private
exports.getLeaves = async (req, res) => {
  try {
    let query = { tenantId: req.tenantId };
    if (req.user.role === 'Staff') {
      const employee = await Employee.findOne({ userId: req.user._id, tenantId: req.tenantId });
      if (!employee) {
        query.employee = null;
      } else {
        query.employee = employee._id;
      }
    } else if (req.user.role === 'Manager') {
      const employeeIds = await Employee.find({ tenantId: req.tenantId, managerId: req.user._id }).distinct('_id');
      query.employee = { $in: employeeIds };
    }
    const leaves = await Leave.find(query)
      .populate('employee', 'firstName lastName designation')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: leaves
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve/Reject Leave
// @route   PUT /api/v1/staff/leaves/:id
// @access  Private (Manager/Admin only)
exports.updateLeaveStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid leave status' });
    }

    let query = { _id: req.params.id, tenantId: req.tenantId };
    if (req.user.role === 'Manager') {
      const employeeIds = await Employee.find({ tenantId: req.tenantId, managerId: req.user._id }).distinct('_id');
      query.employee = { $in: employeeIds };
    }

    const leave = await Leave.findOne(query);
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    leave.status = status;
    await leave.save();

    // If approved, optionally adjust daily attendance or log details
    res.status(200).json({
      success: true,
      data: leave
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// TASK ASSIGNMENT
// ==========================================

// @desc    Assign task to employee
// @route   POST /api/v1/staff/tasks
// @access  Private
exports.createTask = async (req, res) => {
  try {
    const { employeeId, title, description, dueDate } = req.body;

    if (req.user.role === 'Manager') {
      const isMyEmployee = await Employee.findOne({ _id: employeeId, tenantId: req.tenantId, managerId: req.user._id });
      if (!isMyEmployee) {
        return res.status(403).json({ message: 'Not authorized to assign tasks to this employee' });
      }
    }

    const task = await Task.create({
      tenantId: req.tenantId,
      assignedTo: employeeId,
      title,
      description,
      dueDate
    });

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tasks list
// @route   GET /api/v1/staff/tasks
// @access  Private
exports.getTasks = async (req, res) => {
  try {
    let query = { tenantId: req.tenantId };
    if (req.user.role === 'Staff') {
      const employee = await Employee.findOne({ userId: req.user._id, tenantId: req.tenantId });
      if (!employee) {
        query.assignedTo = null;
      } else {
        query.assignedTo = employee._id;
      }
    } else if (req.user.role === 'Manager') {
      const employeeIds = await Employee.find({ tenantId: req.tenantId, managerId: req.user._id }).distinct('_id');
      query.assignedTo = { $in: employeeIds };
    }
    const tasks = await Task.find(query)
      .populate('assignedTo', 'firstName lastName designation')
      .sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task status
// @route   PUT /api/v1/staff/tasks/:id/status
// @access  Private
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !['Pending', 'In Progress', 'Completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status type' });
    }

    let query = { _id: req.params.id, tenantId: req.tenantId };
    if (req.user.role === 'Manager') {
      const employeeIds = await Employee.find({ tenantId: req.tenantId, managerId: req.user._id }).distinct('_id');
      query.assignedTo = { $in: employeeIds };
    } else if (req.user.role === 'Staff') {
      const employee = await Employee.findOne({ userId: req.user._id, tenantId: req.tenantId });
      if (employee) {
        query.assignedTo = employee._id;
      }
    }

    const task = await Task.findOne(query);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.status = status;
    await task.save();

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
