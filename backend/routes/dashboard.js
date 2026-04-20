const express = require('express');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { authMiddleware } = require('./auth');
const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const internshipCount = await Opportunity.countDocuments({ companyId: req.companyId, type: 'Internship' });
    const placementCount = await Opportunity.countDocuments({ companyId: req.companyId, type: 'Placement' });
    const totalPosted = internshipCount + placementCount;
    
    const applicationsCount = await Application.countDocuments({ companyId: req.companyId });
    const shortlistedCount = await Application.countDocuments({ companyId: req.companyId, status: 'Shortlisted' });

    const recentActivities = await Notification.find({ companyId: req.companyId }).sort({ createdAt: -1 }).limit(10);
    
    res.json({
      stats: {
        totalOpportunities: totalPosted,
        totalInternships: internshipCount,
        totalPlacements: placementCount,
        totalApplications: applicationsCount,
        totalShortlisted: shortlistedCount
      },
      recentActivities
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
