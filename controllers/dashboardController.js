const Incident = require('../models/Incident');
const Asset = require('../models/Asset');
const Maintenance = require('../models/Maintenance');
const User = require('../models/User');

// GET /api/dashboard/stats — aggregated statistics for the dashboard
exports.getStats = async (req, res, next) => {
  try {
    // Run all queries in parallel for performance
    const [
      totalIncidents,
      openIncidents,
      totalAssets,
      warningAssets,
      brokenAssets,
      totalMaintenance,
      incidentsByMonth,
      incidentsByPriority,
      assetsByType,
    ] = await Promise.all([
      Incident.countDocuments(),
      Incident.countDocuments({ status: { $in: ['New', 'In Progress'] } }),
      Asset.countDocuments(),
      Asset.countDocuments({ status: 'Warning' }),
      Asset.countDocuments({ status: 'Broken' }),
      Maintenance.countDocuments(),

      // Incidents grouped by month (last 12 months)
      Incident.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 11)) },
          },
        },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),

      // Incidents by priority
      Incident.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),

      // Assets by type
      Asset.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
    ]);

    // Build a 12-month array for the chart
    const monthLabels = [];
    const monthData = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const year = d.getFullYear();
      const month = d.getMonth() + 1;
      monthLabels.push(`${year}-${String(month).padStart(2, '0')}`);
      const found = incidentsByMonth.find((m) => m._id.year === year && m._id.month === month);
      monthData.push(found ? found.count : 0);
    }

    res.json({
      success: true,
      data: {
        totalIncidents,
        openIncidents,
        totalAssets,
        warningAssets,
        brokenAssets,
        totalMaintenance,
        incidentsByMonth: { labels: monthLabels, data: monthData },
        incidentsByPriority,
        assetsByType,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/staff-overview — admin dashboard: staff members + their incident stats
exports.getStaffOverview = async (req, res, next) => {
  try {
    const staff = await User.find({ role: 'it_staff' }).select('name email department');

    const staffIds = staff.map((s) => s._id);

    // Get incident counts per staff (reported + assigned)
    const [reportedCounts, assignedCounts, recentIncidents] = await Promise.all([
      Incident.aggregate([
        { $match: { reportedBy: { $in: staffIds } } },
        { $group: { _id: '$reportedBy', total: { $sum: 1 }, open: { $sum: { $cond: [{ $in: ['$status', ['New', 'In Progress']] }, 1, 0] } } } },
      ]),
      Incident.aggregate([
        { $match: { assignedTo: { $in: staffIds } } },
        { $group: { _id: '$assignedTo', total: { $sum: 1 }, open: { $sum: { $cond: [{ $in: ['$status', ['New', 'In Progress']] }, 1, 0] } } } },
      ]),
      Incident.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('asset', 'assetCode name')
        .populate('reportedBy', 'name')
        .populate('assignedTo', 'name'),
    ]);

    const staffData = staff.map((s) => {
      const reported = reportedCounts.find((r) => r._id.toString() === s._id.toString()) || { total: 0, open: 0 };
      const assigned = assignedCounts.find((a) => a._id.toString() === s._id.toString()) || { total: 0, open: 0 };
      return {
        _id: s._id,
        name: s.name,
        email: s.email,
        department: s.department,
        reported: reported.total,
        reportedOpen: reported.open,
        assigned: assigned.total,
        assignedOpen: assigned.open,
      };
    });

    res.json({ success: true, data: { staff: staffData, recentIncidents } });
  } catch (error) {
    next(error);
  }
};

// PUT /api/dashboard/staff/:id/reset-password — admin resets a staff member's password
exports.resetStaffPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/staff/:id/incidents — incidents for a specific staff member
exports.getStaffIncidents = async (req, res, next) => {
  try {
    const staffId = req.params.id;
    const member = await User.findById(staffId).select('name email');
    if (!member) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const incidents = await Incident.find({
      $or: [{ assignedTo: staffId }, { reportedBy: staffId }],
    })
      .sort({ createdAt: -1 })
      .populate('asset', 'assetCode name')
      .populate('reportedBy', 'name')
      .populate('assignedTo', 'name');

    res.json({ success: true, data: { member, incidents } });
  } catch (error) {
    next(error);
  }
};
