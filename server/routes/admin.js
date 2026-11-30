const router = require('express').Router();
const crypto = require('crypto');
const mongoose = require('mongoose');
const Project = require('../models/Project');
const Vote = require('../models/Vote');

const digest = (s) => crypto.createHash('sha256').update(String(s)).digest();

router.use((req, res, next) => {
  const key = process.env.ADMIN_KEY;
  if (!key) return res.status(503).json({ error: 'Admin is disabled: set ADMIN_KEY in .env' });
  const given = req.get('x-admin-key') || '';
  if (!crypto.timingSafeEqual(digest(given), digest(key))) return res.status(401).json({ error: 'Wrong admin key' });
  next();
});

router.get('/projects', async (req, res, next) => {
  try {
    const status = ['pending', 'approved', 'rejected'].includes(req.query.status) ? req.query.status : 'pending';
    res.json(await Project.find({ status }).sort({ createdAt: -1 }).limit(100).lean());
  } catch (e) { next(e); }
});

router.patch('/projects/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
    const update = {};
    if (['pending', 'approved', 'rejected'].includes(req.body.status)) update.status = req.body.status;
    if (typeof req.body.featured === 'boolean') update.featured = req.body.featured;
    const p = await Project.findByIdAndUpdate(req.params.id, update, { new: true }).lean();
    if (!p) return res.status(404).json({ error: 'Project not found' });
    res.json(p);
  } catch (e) { next(e); }
});

router.delete('/projects/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
    await Promise.all([Project.findByIdAndDelete(req.params.id), Vote.deleteMany({ project: req.params.id })]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
