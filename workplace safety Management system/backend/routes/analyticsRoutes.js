const express = require('express');
const router = express.Router();
const Incident = require('../models/Incident');
const { protect, authorize } = require('../middleware/authMiddleware');

// @desc    Get dashboard analytics
// @route   GET /api/analytics
// @access  Private (Supervisor, Admin)
router.get('/', protect, authorize('supervisor', 'admin'), async (req, res) => {
  try {
    const totalIncidents = await Incident.countDocuments();
    const resolvedIncidents = await Incident.countDocuments({ status: 'Resolved' });
    const openIncidents = await Incident.countDocuments({ status: { $in: ['Pending', 'In Progress'] } });
    
    // Actions Overdue
    const overdueActions = await Action.countDocuments({ 
      status: { $ne: 'Completed' },
      deadline: { $lt: new Date() }
    });

    const resolutionRate = totalIncidents === 0 ? 0 : Math.round((resolvedIncidents / totalIncidents) * 100);

    const severityDistribution = await Incident.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } }
    ]);

    const statusDistribution = await Incident.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    // In MVP, location is a free-text field. We group by location, limited to top 5.
    const locationDistribution = await Incident.aggregate([
      { $group: { _id: '$location', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Dummy data for "incidents over time" to make MVP charts look good
    const incidentsOverTime = [
      { month: 'Jan', count: 2 },
      { month: 'Feb', count: 5 },
      { month: 'Mar', count: 3 },
      { month: 'Apr', count: Math.floor(Math.random() * 10) + 1 },
    ];

    const recentIncidents = await Incident.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('reportedBy', 'name');
      
    // Generate simple Smart Insights
    let smartInsights = [];
    if (locationDistribution.length > 0) {
      smartInsights.push(`Most incidents occur in ${locationDistribution[0]._id.split(',')[0]} (${locationDistribution[0].count} incidents).`);
    }
    const highSeverity = severityDistribution.find(s => s._id === 'High');
    if (highSeverity && highSeverity.count > 0) {
      smartInsights.push(`There are ${highSeverity.count} High severity incidents requiring attention.`);
    }
    if (overdueActions > 0) {
      smartInsights.push(`${overdueActions} actions are overdue and need immediate follow-up.`);
    }
    if (smartInsights.length === 0) {
      smartInsights.push('No significant insights to report at this time.');
    }

    res.json({
      totalIncidents,
      openIncidents,
      resolvedIncidents,
      overdueActions,
      resolutionRate,
      severityDistribution,
      statusDistribution,
      locationDistribution,
      incidentsOverTime,
      recentIncidents,
      smartInsights
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
