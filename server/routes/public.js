const router = require('express').Router();
const Project = require('../models/Project');
const courses = require('../config/courses.json');

const siteUrl = () => (process.env.SITE_URL || 'http://localhost:5000').replace(/\/$/, '');

router.get('/api/courses', (req, res) => res.json(courses));

router.get('/api/stats', async (req, res, next) => {
  try {
    const [agg] = await Project.aggregate([{ $match: { status: 'approved' } }, { $group: { _id: null, projects: { $sum: 1 }, upvotes: { $sum: '$upvotes' } } }]);
    res.json({ projects: agg ? agg.projects : 0, upvotes: agg ? agg.upvotes : 0, courses: courses.length });
  } catch (e) { next(e); }
});

router.get('/sitemap.xml', async (req, res, next) => {
  try {
    const rows = await Project.find({ status: 'approved' }, { slug: 1, updatedAt: 1 }).lean();
    const urls = [`<url><loc>${siteUrl()}/</loc></url>`, ...rows.map((p) => `<url><loc>${siteUrl()}/project/${encodeURIComponent(p.slug)}</loc><lastmod>${new Date(p.updatedAt).toISOString()}</lastmod></url>`)];
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
  } catch (e) { next(e); }
});

router.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nAllow: /\nSitemap: ${siteUrl()}/sitemap.xml\n`));

module.exports = router;
