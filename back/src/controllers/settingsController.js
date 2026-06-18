const mongoose = require('mongoose');
const Company = require('../models/Company');

// @desc    Get database connection health status
// @route   GET /api/v1/settings/db-status
// @access  Private
exports.getDbStatus = async (req, res) => {
  try {
    const state = mongoose.connection.readyState;
    const states = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
    const host = mongoose.connection.host || 'N/A';
    const dbName = mongoose.connection.name || 'N/A';
    
    let rawUri = process.env.MONGODB_URI || '';
    let sanitizedUri = rawUri;
    if (rawUri.includes('@')) {
      const parts = rawUri.split('@');
      const schemeAndUser = parts[0];
      const hostAndParams = parts[1];
      const schemeAndUserParts = schemeAndUser.split('//');
      const scheme = schemeAndUserParts[0];
      const credentials = schemeAndUserParts[1] || '';
      const credentialsParts = credentials.split(':');
      const username = credentialsParts[0] || '';
      sanitizedUri = `${scheme}//${username}:******@${hostAndParams}`;
    }

    const isInMemory = host.includes('127.0.0.1') || host.includes('localhost') || !rawUri.includes('mongodb+srv');

    res.status(200).json({
      success: true,
      data: {
        status: states[state] || 'Unknown',
        host,
        dbName,
        isInMemory,
        uri: isInMemory ? 'mongodb://127.0.0.1/<in-memory-port>' : sanitizedUri
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tenant settings
// @route   GET /api/v1/settings
// @access  Private
exports.getCompanySettings = async (req, res) => {
  try {
    const company = await Company.findById(req.tenantId);
    if (!company) {
      return res.status(404).json({ message: 'Organization settings not found' });
    }
    res.status(200).json({
      success: true,
      data: company
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update company profile and branding settings
// @route   PUT /api/v1/settings
// @access  Private (Admin Only)
exports.updateCompanySettings = async (req, res) => {
  try {
    const company = await Company.findById(req.tenantId);
    if (!company) {
      return res.status(404).json({ message: 'Organization settings not found' });
    }

    const updated = await Company.findByIdAndUpdate(
      req.tenantId,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: updated
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
