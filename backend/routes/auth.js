const express = require('express');
const jwt = require('jsonwebtoken');
const Company = require('../models/Company');
const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const company = await Company.findOne({ email });
    if (!company) return res.status(404).json({ message: 'Company not found' });
    
    // In demo, password check can be raw. Real world uses bcrypt.
    if (company.password !== password) return res.status(401).json({ message: 'Invalid credentials' });
    
    const token = jwt.sign({ id: company._id }, process.env.JWT_SECRET || 'supersecret123', { expiresIn: '1d' });
    res.json({ token, company: { _id: company._id, name: company.name, email: company.email } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const authMiddleware = async (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET || 'supersecret123');
    const company = await Company.findById(decoded.id);
    if (!company) {
      return res.status(401).json({ message: 'Company session expired' });
    }
    req.companyId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = router;
module.exports.authMiddleware = authMiddleware;
