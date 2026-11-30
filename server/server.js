require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const Project = require('./models/Project');
const { injectMeta, projectJsonLd } = require('./lib/seo');

const app = express();
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"], scriptSrc: ["'self'"], objectSrc: ["'none'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'], fontSrc: ['https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https:'], connectSrc: ["'self'"], frameAncestors: ["'self'"],
      'upgrade-insecure-requests': process.env.NODE_ENV === 'production' ? [] : null,
    },
  },
}));
app.use(cors({ origin: process.env.CLIENT_URL || false }));
app.use(express.json({ limit: '20kb' }));

app.use(require('./routes/public'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// ---- production: serve the React build, with per-page SEO tags ----
const dist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(dist)) {
  const site = () => (process.env.SITE_URL || '').replace(/\/$/, '');
  const template = () => fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  app.use(express.static(dist, { index: false, maxAge: '1h' }));

  app.get('/project/:slug', async (req, res, next) => {
    try {
      const p = await Project.findOne({ slug: req.params.slug, status: 'approved' }).lean();
      if (!p) return res.status(404).send(injectMeta(template(), { title: 'Project not found | Uncodemy Project Hub', description: 'This project does not exist.', url: `${site()}/` }));
      res.send(injectMeta(template(), { title: `${p.title} by ${p.studentName} | Uncodemy Project Hub`, description: p.summary, url: `${site()}/project/${p.slug}`, jsonLd: projectJsonLd(p, site()) }));
    } catch (e) { next(e); }
  });
  app.get('*', (req, res) => res.send(injectMeta(template(), {
    title: 'Student Project Ideas: School, Final Year, IGNOU & Graduation Projects | Uncodemy',
    description: 'Browse real student projects from Uncodemy with live demos and GitHub links. Find school project, final year project, IGNOU project and graduation project ideas.',
    url: `${site()}${req.path === '/' ? '/' : req.path}`,
  })));
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Server error' });
});

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/project-hub')
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('Project Hub API running')))
  .catch((e) => { console.error('Mongo connection failed:', e.message); process.exit(1); });
