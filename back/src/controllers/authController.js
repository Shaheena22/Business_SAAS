const crypto = require('crypto');
const User = require('../models/User');
const Company = require('../models/Company');
const Session = require('../models/Session');
const Order = require('../models/Order');
const { generateToken, generateRefreshToken } = require('../utils/generateToken');
const { sendWelcomeEmail, sendVerificationEmail, sendResetPasswordEmail } = require('../services/emailService');
const { seedTenantData } = require('../utils/seeder');

// Helper to save session details
const createUserSession = async (userId, refreshToken, req) => {
  const userAgent = req.headers['user-agent'] || 'Unknown';
  const ipAddress = req.ip || req.connection.remoteAddress || '0.0.0.0';
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 Days

  await Session.create({
    userId,
    refreshToken,
    userAgent,
    ipAddress,
    expiresAt,
  });
};

// @desc    Register user & company (Tenant Creation)
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { companyName, companyEmail, companyPhone, userName, email, password } = req.body;

    // Check if company exists
    let company = await Company.findOne({ email: companyEmail });
    if (company) {
      return res.status(400).json({ message: 'Company with this email already exists' });
    }

    // Create Company
    company = await Company.create({
      name: companyName,
      email: companyEmail,
      phone: companyPhone,
    });

    // Generate Verification Token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Create Admin User for this Company
    const user = await User.create({
      tenantId: company._id,
      name: userName,
      email,
      password,
      role: 'Admin',
      verificationToken,
      isEmailVerified: false,
    });

    // Generate Tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Save Session to Database
    await createUserSession(user._id, refreshToken, req);

    // Seed Tenant mock data disabled
    // await seedTenantData(company._id, user._id);

    // Enqueue emails in background
    try {
      await sendWelcomeEmail(user.email, user.name);
      await sendVerificationEmail(user.email, user.name, verificationToken);
    } catch (err) {
      console.error('Email dispatch failed during registration:', err.message);
    }

    res.status(201).json({
      success: true,
      token,
      refreshToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        isEmailVerified: user.isEmailVerified,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    let { email, password } = req.body;
    if (email) email = email.trim().toLowerCase();

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide an email and password' });
    }

    // RBAC: Hardcoded Admin Interceptor
    if (email === 'admin@hub.com' && password === 'Password123!') {
      let company = await Company.findOne();
      if (!company) {
        company = await Company.create({
          name: 'Northeast Industrial Corp',
          email: 'billing@northeast.com',
          phone: '+1 555-9080'
        });
      }

      let user = await User.findOne({ email: 'admin@hub.com' }).select('+password');
      if (!user) {
        user = await User.create({
          tenantId: company._id,
          name: 'Alexander Admin',
          email: 'admin@hub.com',
          password: 'Password123!',
          role: 'Admin',
          isEmailVerified: true
        });
      }

      const token = generateToken(user._id);
      const refreshToken = generateRefreshToken(user._id);
      await createUserSession(user._id, refreshToken, req);

      return res.status(200).json({
        success: true,
        token,
        refreshToken,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          tenantId: user.tenantId,
          isEmailVerified: user.isEmailVerified,
        }
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid credentials or inactive account' });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Save session
    await createUserSession(user._id, refreshToken, req);

    res.status(200).json({
      success: true,
      token,
      refreshToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        isEmailVerified: user.isEmailVerified,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new Manager user (Admin Only)
// @route   POST /api/v1/auth/create-manager
// @access  Private (Admin Only)
exports.createManager = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    let existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const user = await User.create({
      tenantId: req.tenantId,
      name,
      email,
      password,
      role: 'Manager',
      isEmailVerified: true
    });

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Refresh access token
// @route   POST /api/v1/auth/refresh
// @access  Public
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token is required' });
    }

    // Verify session in DB
    const session = await Session.findOne({ refreshToken, isValid: true });
    if (!session) {
      return res.status(401).json({ message: 'Invalid refresh token session' });
    }

    // Check if session has expired
    if (session.expiresAt < new Date()) {
      session.isValid = false;
      await session.save();
      return res.status(401).json({ message: 'Refresh token expired' });
    }

    // Generate new Access Token
    const accessToken = generateToken(session.userId);

    res.status(200).json({
      success: true,
      token: accessToken,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Email Token
// @route   GET /api/v1/auth/verify-email
// @access  Public
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ message: 'Verification token is required' });
    }

    const user = await User.findOne({ verificationToken: token });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification token' });
    }

    user.isEmailVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Email verified successfully! You can now log in.',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Forgot Password
// @route   POST /api/v1/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Send standard success to prevent email enumeration
      return res.status(200).json({
        success: true,
        message: 'If the email exists, a reset link will be sent.',
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    try {
      await sendResetPasswordEmail(user.email, user.name, resetToken);
    } catch (err) {
      console.error('Password reset email failed:', err.message);
    }

    res.status(200).json({
      success: true,
      message: 'Password reset link sent to your email.',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset Password
// @route   POST /api/v1/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    user.password = newPassword; // Pre-save hook will encrypt this
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully. You can now log in.',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Logout & invalidate refresh token
// @route   POST /api/v1/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await Session.findOneAndUpdate({ refreshToken }, { isValid: false });
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get active user details
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).lean();
    const company = await Company.findById(req.tenantId);

    if (user.role === 'Staff') {
      const Employee = require('../models/Employee');
      const employeeProfile = await Employee.findOne({ userId: user._id });
      if (employeeProfile) {
        user.employeeProfile = employeeProfile;
      }
    }

    res.status(200).json({
      success: true,
      user,
      company,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all managers for a tenant
// @route   GET /api/v1/auth/managers
// @access  Private (Admin Only)
exports.getManagers = async (req, res) => {
  try {
    const managers = await User.find({ tenantId: req.tenantId, role: 'Manager' }).select('-password');
    res.status(200).json({ success: true, data: managers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a manager
// @route   PUT /api/v1/auth/managers/:id
// @access  Private (Admin Only)
exports.updateManager = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.findOne({ _id: req.params.id, tenantId: req.tenantId, role: 'Manager' });
    
    if (!user) {
      return res.status(404).json({ message: 'Manager not found' });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password; // Will be hashed by pre-save hook
    
    await user.save();
    
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle active status of a manager
// @route   PUT /api/v1/auth/managers/:id/status
// @access  Private (Admin Only)
exports.toggleManagerStatus = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, tenantId: req.tenantId, role: 'Manager' });
    
    if (!user) {
      return res.status(404).json({ message: 'Manager not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Export manager data and delete
// @route   DELETE /api/v1/auth/managers/:id/export
// @access  Private (Admin Only)
exports.exportAndDeleteManager = async (req, res) => {
  try {
    const manager = await User.findOne({ _id: req.params.id, tenantId: req.tenantId, role: 'Manager' });
    if (!manager) {
      return res.status(404).json({ message: 'Manager not found' });
    }

    // Gather data
    const orders = await Order.find({ salesPerson: manager._id, tenantId: req.tenantId });
    
    // Create CSV content
    let csvContent = 'Type,ID,Details,Amount,Date\n';
    csvContent += `Manager,${manager._id},${manager.name} (${manager.email}),0,${manager.createdAt}\n`;
    
    orders.forEach(o => {
      csvContent += `Order,${o.orderNumber},Customer: ${o.customer},${o.grandTotal},${o.createdAt}\n`;
    });

    // Delete orders and then manager
    await Order.deleteMany({ salesPerson: manager._id, tenantId: req.tenantId });
    await User.findByIdAndDelete(manager._id);

    // Set headers for download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="manager_${manager.name.replace(/\\s+/g, '_')}_data.csv"`);
    
    res.status(200).send(csvContent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
