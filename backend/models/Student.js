const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  college: { type: String, required: true },
  branch: { type: String, required: true },
  year: { type: String, required: true },
  skills: [{ type: String }],
  progress: {
    dsa: { type: Number, default: 0 },
    webDev: { type: Number, default: 0 }
  },
  resumeUrl: { type: String }, // Link to sample pdf
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
