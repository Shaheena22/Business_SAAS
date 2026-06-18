const AuditLog = require('../models/AuditLog');

// @desc    Get system audit logs
// @route   GET /api/v1/audit-logs
// @access  Private (Admin Only)
exports.getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20, module, search = '', startDate, endDate } = req.query;

    const query = { tenantId: req.tenantId };

    if (module) {
      query.module = module;
    }

    if (search) {
      query.$or = [
        { userName: { $regex: search, $options: 'i' } },
        { action: { $regex: search, $options: 'i' } }
      ];
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const total = await AuditLog.countDocuments(query);
    const logs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: logs,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
