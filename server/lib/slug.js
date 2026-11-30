const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60).replace(/^-|-$/g, '') || 'project';
const withSuffix = (s) => `${slugify(s)}-${Math.random().toString(36).slice(2, 6)}`;
module.exports = { slugify, withSuffix };
