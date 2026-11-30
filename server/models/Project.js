const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true },
    summary: { type: String, required: true, maxlength: 200 },
    description: { type: String, default: '', maxlength: 3000 },
    studentName: { type: String, required: true, maxlength: 60 },
    course: { type: String, required: true, index: true },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true, index: true },
    projectType: { type: String, enum: ['school', 'final-year', 'ignou', 'graduation'], required: true, index: true },
    techStack: [String],
    liveUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    upvotes: { type: Number, default: 0, min: 0, index: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    featured: { type: Boolean, default: false },
    sample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ProjectSchema.index({ title: 'text', summary: 'text', studentName: 'text', techStack: 'text' }, { weights: { title: 5, techStack: 3, summary: 2, studentName: 1 } });

module.exports = mongoose.model('Project', ProjectSchema);
