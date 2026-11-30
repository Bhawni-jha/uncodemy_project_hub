const router = require('express').Router();
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const Project = require('../models/Project');
const Vote = require('../models/Vote');
const { validateProject, COURSE_SLUGS, LEVELS, TYPES } = require('../lib/validate');
const { withSuffix } = require('../lib/slug');

const VOTER_RE = /^[0-9a-f-]{36}$/i;
const limiter = (max, windowMs, message) => rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { error: message } });
const voteLimit = limiter(60, 60_000, 'Too many votes. Slow down.');
const submitLimit = limiter(5, 3_600_000, 'You can submit up to 5 projects per hour.');
const bad = (res, msg, code = 400) => res.status(code).json({ error: msg });

async function votedSet(req, ids) {
  const voter = req.get('x-voter-id');
  if (!voter || !VOTER_RE.test(voter) || !ids.length) return new Set();
  const rows = await Vote.find({ voter, project: { $in: ids } }, { project: 1 }).lean();
  return new Set(rows.map((r) => String(r.project)));
}

router.get('/', async (req, res, next) => {
  try {
    const { q, course, level, type } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 12, 24);
    const filter = { status: 'approved' };
    if (COURSE_SLUGS.includes(course)) filter.course = course;
    if (LEVELS.includes(level)) filter.level = level;
    if (TYPES.includes(type)) filter.projectType = type;
    const search = typeof q === 'string' && q.trim() ? q.trim().slice(0, 80) : '';
    let cursor;
    if (search) {
      filter.$text = { $search: search };
      cursor = Project.find(filter, { score: { $meta: 'textScore' }, description: 0 });
      cursor = req.query.sort === 'new' ? cursor.sort({ createdAt: -1 }) : cursor.sort({ score: { $meta: 'textScore' }, upvotes: -1 });
    } else {
      cursor = Project.find(filter, { description: 0 });
      cursor = req.query.sort === 'new' ? cursor.sort({ createdAt: -1 }) : cursor.sort({ featured: -1, upvotes: -1, createdAt: -1 });
    }
    const [items, total] = await Promise.all([cursor.skip((page - 1) * limit).limit(limit).lean(), Project.countDocuments(filter)]);
    const voted = await votedSet(req, items.map((p) => p._id));
    res.json({ items: items.map((p) => ({ ...p, votedByMe: voted.has(String(p._id)) })), total, page, pages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const p = await Project.findOne({ slug: req.params.slug, status: 'approved' }).lean();
    if (!p) return bad(res, 'Project not found', 404);
    const [related, voted] = await Promise.all([
      Project.find({ course: p.course, status: 'approved', _id: { $ne: p._id } }, { description: 0 }).sort({ upvotes: -1 }).limit(3).lean(),
      votedSet(req, [p._id]),
    ]);
    res.json({ ...p, votedByMe: voted.has(String(p._id)), related });
  } catch (e) { next(e); }
});

router.post('/', submitLimit, async (req, res, next) => {
  try {
    if (req.body && req.body.website) return res.status(201).json({ ok: true }); // honeypot: bots fill hidden fields
    const { data, errors, ok } = validateProject(req.body);
    if (!ok) return res.status(400).json({ error: 'Please fix the highlighted fields', fields: errors });
    await Project.create({ ...data, slug: withSuffix(data.title), status: 'pending' });
    res.status(201).json({ ok: true, message: 'Thanks! Your project was sent for review.' });
  } catch (e) { next(e); }
});

async function vote(req, res, next, add) {
  try {
    const id = req.params.id, voter = req.get('x-voter-id');
    if (!mongoose.isValidObjectId(id)) return bad(res, 'Invalid project id');
    if (!voter || !VOTER_RE.test(voter)) return bad(res, 'Missing voter id');
    const project = await Project.findOne({ _id: id, status: 'approved' }, { _id: 1 }).lean();
    if (!project) return bad(res, 'Project not found', 404);
    if (add) {
      try { await Vote.create({ project: id, voter }); } catch (e) { if (e.code === 11000) return bad(res, 'You already upvoted this project', 409); throw e; }
      const p = await Project.findByIdAndUpdate(id, { $inc: { upvotes: 1 } }, { new: true, projection: { upvotes: 1 } });
      return res.json({ upvotes: p.upvotes, votedByMe: true });
    }
    const removed = await Vote.findOneAndDelete({ project: id, voter });
    const p = removed
      ? await Project.findOneAndUpdate({ _id: id, upvotes: { $gt: 0 } }, { $inc: { upvotes: -1 } }, { new: true, projection: { upvotes: 1 } })
      : await Project.findById(id, { upvotes: 1 });
    res.json({ upvotes: p ? p.upvotes : 0, votedByMe: false });
  } catch (e) { next(e); }
}
router.post('/:id/vote', voteLimit, (req, res, next) => vote(req, res, next, true));
router.delete('/:id/vote', voteLimit, (req, res, next) => vote(req, res, next, false));

module.exports = router;
