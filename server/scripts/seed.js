// Sample data so the hub is not empty. Marked sample:true; delete them from /admin when real projects arrive.
require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('../models/Project');
const { slugify } = require('../lib/slug');

const GH = 'https://github.com/Bhawni-jha/';
const S = (title, summary, course, level, projectType, techStack, upvotes, extra = {}) =>
  ({ title, summary, course, level, projectType, techStack, upvotes, studentName: 'Uncodemy student', sample: true, status: 'approved', ...extra });

const projects = [
  S('DocuMate: Document Processing Automation', 'Upload PDFs or images, read them with OCR, auto-classify them and search extracted names, dates and amounts.', 'full-stack', 'intermediate', 'final-year', ['MongoDB', 'Express', 'React', 'Node.js', 'Tesseract.js'], 42, { githubUrl: GH + 'documate', featured: true }),
  S('EnergyTrack: Energy Consumption Analyzer', 'Track daily and monthly electricity use, estimate the bill, find peak hours and get saving tips.', 'full-stack', 'intermediate', 'final-year', ['MongoDB', 'Express', 'React', 'Node.js', 'Recharts'], 35, { githubUrl: GH + 'energy_track' }),
  S('SpeedScope: Website Performance Analyzer', 'Enter a URL to get a performance score, page weight, compression and caching report with fixes.', 'full-stack', 'advanced', 'graduation', ['MongoDB', 'Express', 'React', 'Node.js', 'Cheerio'], 29, { githubUrl: GH + 'speedscope' }),
  S('Fake Job Posting Detector', 'Paste a job description and get a Real / Suspicious score with red-flag words highlighted.', 'data-science', 'intermediate', 'final-year', ['Python', 'Flask', 'scikit-learn', 'TF-IDF', 'NLP'], 48, { githubUrl: GH + 'fake-job-testing', featured: true }),
  S('Calculator with Tkinter', 'A simple, menu-based and GUI calculator in Python with input checks and divide-by-zero handling.', 'python', 'beginner', 'school', ['Python', 'Tkinter'], 31),
  S('Student Result Management System', 'Add students, enter marks and generate result cards with a clean dashboard.', 'full-stack', 'beginner', 'school', ['React', 'Node.js', 'Express', 'MongoDB'], 24),
  S('IGNOU Assignment Tracker', 'Track assignment deadlines, submission status and exam dates for every IGNOU course.', 'full-stack', 'beginner', 'ignou', ['React', 'Node.js', 'MongoDB'], 19),
  S('Library Management System', 'Issue and return books, track fines and search the catalogue.', 'python', 'intermediate', 'final-year', ['Python', 'SQLite', 'Flask'], 17),
  S('Sales Dashboard with Insights', 'Clean a sales dataset and build an interactive dashboard with monthly trends and top products.', 'data-analytics', 'intermediate', 'graduation', ['Excel', 'SQL', 'Power BI'], 15),
  S('Movie Recommendation System', 'Suggest movies based on what a user liked, using content similarity.', 'data-science', 'intermediate', 'final-year', ['Python', 'Pandas', 'scikit-learn'], 21),
  S('College FAQ Chatbot', 'A chatbot that answers common college questions about fees, courses and dates.', 'ai', 'intermediate', 'graduation', ['Python', 'NLP', 'Flask'], 13),
  S('Login Page Test Automation', 'Automated test suite for a login flow with positive and negative cases and a test report.', 'software-testing', 'intermediate', 'final-year', ['Selenium', 'Java', 'TestNG'], 11),
].map((p) => ({ ...p, slug: slugify(p.title) }));

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/project-hub');
  await Project.deleteMany({ sample: true });
  await Project.insertMany(projects);
  console.log(`Seeded ${projects.length} sample projects`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
