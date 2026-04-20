const express = require('express');
const Company = require('../models/Company');
const { authMiddleware } = require('./auth');
const router = express.Router();

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const company = await Company.findById(req.companyId).select('-password');
    res.json(company);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
