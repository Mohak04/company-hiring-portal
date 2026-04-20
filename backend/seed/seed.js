const mongoose = require('mongoose');
require('dotenv').config({ path: '../.env' });
const Company = require('../models/Company');
const Student = require('../models/Student');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const Notification = require('../models/Notification');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hiredin_company');
    console.log('MongoDB connected for seeding...');

    // Clear db
    await Company.deleteMany({});
    await Student.deleteMany({});
    await Opportunity.deleteMany({});
    await Application.deleteMany({});
    await Notification.deleteMany({});

    // 1. Create Companies
    const infosys = await Company.create({
      name: 'Infosys',
      email: 'hr@infosys.com',
      password: 'infosys123',
      industry: 'IT Services',
      location: 'Bangalore',
      contactNumber: '+91-9876543210',
      description: 'Infosys Limited is an Indian multinational information technology company that provides business consulting, information technology and outsourcing services.'
    });

    const amazon = await Company.create({
      name: 'Amazon',
      email: 'hr@amazon.com',
      password: 'amazon123',
      industry: 'Internet / Tech',
      location: 'Bangalore / Seattle',
      contactNumber: '+91-9876543211',
      description: 'Amazon is a global technology company focusing on e-commerce, cloud computing, online advertising, digital streaming, and artificial intelligence.'
    });

    // 2. Create Students
    const mohak = await Student.create({
      name: 'Mohak Nimje', email: 'mohak@hiredin.com', college: 'GHRCE', branch: 'Computer Engineering', year: '4th Year',
      skills: ['DSA', 'MERN'], progress: { dsa: 70, webDev: 50 }, resumeUrl: 'http://localhost:5000/public/sample_resume.pdf'
    });
    const riya = await Student.create({
      name: 'Riya Sharma', email: 'riya@hiredin.com', college: 'VIT', branch: 'IT', year: '3rd Year',
      skills: ['Machine Learning'], progress: { dsa: 40, webDev: 30 }, resumeUrl: 'http://localhost:5000/public/sample_resume.pdf'
    });
    const aman = await Student.create({
      name: 'Aman Patel', email: 'aman@hiredin.com', college: 'VNIT', branch: 'CSE', year: '4th Year',
      skills: ['MERN Stack'], progress: { dsa: 80, webDev: 90 }, resumeUrl: 'http://localhost:5000/public/sample_resume.pdf'
    });

    // 3. Create Opportunities
    const amzIntern1 = await Opportunity.create({
      companyId: amazon._id, companyName: 'Amazon',
      type: 'Internship', role: 'Software Development Intern', stipend: '₹80,000 per month', location: 'Bangalore', duration: '2 Months',
      requiredSkills: ['DSA', 'Java', 'C++'], description: 'Looking for enthusiastic 3rd/4th year students for Summer Internship',
      applicationDeadline: new Date(new Date().setMonth(new Date().getMonth() + 1))
    });

    const amzIntern2 = await Opportunity.create({
      companyId: amazon._id, companyName: 'Amazon',
      type: 'Internship', role: 'Cloud Support Intern', stipend: '₹50,000 per month', location: 'Hyderabad', duration: '6 Months',
      requiredSkills: ['AWS', 'Networking'], description: 'Join our AWS team as a cloud support engineer intern.',
      applicationDeadline: new Date(new Date().setMonth(new Date().getMonth() + 2))
    });

    const amzPlace1 = await Opportunity.create({
      companyId: amazon._id, companyName: 'Amazon',
      type: 'Placement', role: 'SDE 1', package: '₹40 LPA', location: 'Bangalore',
      requiredSkills: ['DSA', 'System Design'], eligibilityCriteria: 'CGPA > 8.0', description: 'Full-time SDE role.',
      applicationDeadline: new Date(new Date().setMonth(new Date().getMonth() + 1))
    });

    const infoPlace1 = await Opportunity.create({
      companyId: infosys._id, companyName: 'Infosys',
      type: 'Placement', role: 'System Engineer', package: '₹3.6 LPA', location: 'Bangalore',
      requiredSkills: ['Java', 'SQL'], eligibilityCriteria: 'CGPA > 6.5', description: 'Join as a system engineer.',
      applicationDeadline: new Date(new Date().setMonth(new Date().getMonth() + 1))
    });

    // 4. Create Applications
    // Mohak apps
    const app1 = await Application.create({ studentId: mohak._id, opportunityId: amzIntern1._id, companyId: amazon._id, status: 'Shortlisted' });
    const app2 = await Application.create({ studentId: aman._id, opportunityId: amzIntern2._id, companyId: amazon._id, status: 'Shortlisted' });
    const app3 = await Application.create({ studentId: riya._id, opportunityId: amzIntern1._id, companyId: amazon._id, status: 'Pending' });

    await Application.create({ studentId: mohak._id, opportunityId: infoPlace1._id, companyId: infosys._id, status: 'Pending' });
    await Application.create({ studentId: aman._id, opportunityId: infoPlace1._id, companyId: infosys._id, status: 'Shortlisted' });

    // 5. Create Notifications
    await Notification.create([
      { companyId: amazon._id, message: 'New student applied for Software Development Intern.' },
      { companyId: amazon._id, message: 'Student Mohak Nimje shortlisted for Software Development Intern' },
      { companyId: amazon._id, message: 'Student Aman Patel shortlisted for Cloud Support Intern' },
      { companyId: infosys._id, message: 'Student Aman Patel shortlisted for System Engineer' }
    ]);

    console.log('Seed dummy data successful!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedDB();
