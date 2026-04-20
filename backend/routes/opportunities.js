const express = require('express');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { authMiddleware } = require('./auth');
const router = express.Router();

// Get company opportunities
router.get('/', authMiddleware, async (req, res) => {
  try {
    // Auto-close opportunities whose deadlines have passed
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    await Opportunity.updateMany(
      { companyId: req.companyId, status: 'Open', applicationDeadline: { $lt: today } },
      { $set: { status: 'Closed' } }
    );

    const opps = await Opportunity.find({ companyId: req.companyId }).sort({ createdAt: -1 }).lean();
    for (let opp of opps) {
      opp.applicationsCount = await Application.countDocuments({ opportunityId: opp._id });
    }
    res.json(opps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const newOpp = new Opportunity({ ...req.body, companyId: req.companyId });
    await newOpp.save();
    
    // Create activity notification
    const typeLabel = newOpp.type === 'Internship' ? 'Internship' : 'Placement';
    await Notification.create({
      companyId: req.companyId,
      message: `${typeLabel} posted for ${newOpp.role}`
    });
    
    res.status(201).json(newOpp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const opp = await Opportunity.findOneAndUpdate({ _id: req.params.id, companyId: req.companyId }, req.body, { new: true });
    res.json(opp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Opportunity.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    await Application.deleteMany({ opportunityId: req.params.id });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/withdraw', authMiddleware, async (req, res) => {
  try {
    const opp = await Opportunity.findOneAndUpdate({ _id: req.params.id, companyId: req.companyId }, { status: 'Withdrawn' }, { new: true });
    res.json(opp);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
