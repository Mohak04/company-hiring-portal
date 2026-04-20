const express = require('express');
const Student = require('../models/Student');
const { authMiddleware } = require('./auth');
const router = express.Router();

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
