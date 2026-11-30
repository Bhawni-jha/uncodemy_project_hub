const courses = require('../config/courses.json');

const COURSE_SLUGS = courses.map((c) => c.slug);
const LEVELS = ['beginner', 'intermediate', 'advanced'];
const TYPES = ['school', 'final-year', 'ignou', 'graduation'];

const cleanStr = (v, max) => (typeof v === 'string' ? v.replace(/[ \t]+/g, ' ').trim().slice(0, max) : '');

// Returns '' (empty), a safe http(s) URL string, or null (invalid)
function cleanUrl(v) {
  if (v === undefined || v === null || String(v).trim() === '') return '';
  try {
    const u = new URL(String(v).trim());
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return null;
    return u.href.slice(0, 300);
  } catch { return null; }
}

function cleanTags(v) {
  const list = Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : [];
  const out = [];
  for (const t of list) {
    const s = cleanStr(String(t), 24);
    if (s && !out.some((x) => x.toLowerCase() === s.toLowerCase())) out.push(s);
  }
  return out.slice(0, 10);
}

function validateProject(body = {}) {
  const errors = {};
  const data = {
    title: cleanStr(body.title, 80),
    summary: cleanStr(body.summary, 200),
    description: typeof body.description === 'string' ? body.description.trim().slice(0, 3000) : '',
    studentName: cleanStr(body.studentName, 60),
    course: cleanStr(body.course, 40),
    level: cleanStr(body.level, 20),
    projectType: cleanStr(body.projectType, 20),
    techStack: cleanTags(body.techStack),
    liveUrl: cleanUrl(body.liveUrl),
    githubUrl: cleanUrl(body.githubUrl),
  };
  if (data.title.length < 5) errors.title = 'Title must be at least 5 characters';
  if (data.summary.length < 20) errors.summary = 'Summary must be at least 20 characters';
  if (data.studentName.length < 2) errors.studentName = 'Student name is required';
  if (!COURSE_SLUGS.includes(data.course)) errors.course = 'Choose a course';
  if (!LEVELS.includes(data.level)) errors.level = 'Choose a level';
  if (!TYPES.includes(data.projectType)) errors.projectType = 'Choose a project type';
  if (!data.techStack.length) errors.techStack = 'Add at least one technology';
  if (data.liveUrl === null) errors.liveUrl = 'Enter a valid http(s) link';
  if (data.githubUrl === null) errors.githubUrl = 'Enter a valid link';
  else if (data.githubUrl && new URL(data.githubUrl).hostname.replace(/^www\./, '') !== 'github.com') errors.githubUrl = 'GitHub link must be on github.com';
  if (!errors.liveUrl && !errors.githubUrl && !data.liveUrl && !data.githubUrl) errors.githubUrl = 'Add a GitHub link or a live demo link';
  return { data, errors, ok: Object.keys(errors).length === 0 };
}

module.exports = { validateProject, cleanUrl, cleanTags, COURSE_SLUGS, LEVELS, TYPES };
