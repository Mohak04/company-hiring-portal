const express = require('express');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { authMiddleware } = require('./auth');
const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const status = req.query.status;
    const filter = { companyId: req.companyId };
    if (status) filter.status = status;
    const applications = await Application.find(filter)
      .populate('studentId')
      .populate('opportunityId')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/status', authMiddleware, async (req, res) => {
  try {
    const app = await Application.findOneAndUpdate(
      { _id: req.params.id, companyId: req.companyId },
      { status: req.body.status },
      { new: true }
    ).populate('studentId').populate('opportunityId');
    
    if (req.body.status === 'Shortlisted') {
      await Notification.create({
        companyId: req.companyId,
        message: `Student ${app.studentId.name} shortlisted for ${app.opportunityId.role}`
      });
    }

    res.json(app);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
