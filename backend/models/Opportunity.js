const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  companyName: { type: String, required: true },
  type: { type: String, enum: ['Internship', 'Placement'], required: true },
  role: { type: String, required: true },
  stipend: { type: String }, // For Internship
  package: { type: String }, // For Placement
  location: { type: String, required: true },
  duration: { type: String }, // For Internship
  requiredSkills: [{ type: String }],
  eligibilityCriteria: { type: String }, // For Placement
  description: { type: String, required: true },
  applicationDeadline: { type: Date, required: true },
  files: [{
    name: String,
    url: String
  }],
  status: { type: String, enum: ['Open', 'Closed', 'Withdrawn'], default: 'Open' }
}, { timestamps: true });

module.exports = mongoose.model('Opportunity', opportunitySchema);
