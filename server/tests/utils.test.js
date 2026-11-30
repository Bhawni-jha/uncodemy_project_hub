const test = require('node:test');
const assert = require('node:assert');
const { validateProject, cleanUrl, cleanTags } = require('../lib/validate');
const { slugify } = require('../lib/slug');
const { injectMeta, safeJson } = require('../lib/seo');

const good = { title: 'Student Result System', summary: 'Add students, enter marks and print result cards.', studentName: 'Asha K', course: 'full-stack',
  level: 'beginner', projectType: 'school', techStack: 'React, Node.js, react', githubUrl: 'https://github.com/someone/repo' };

test('slugify', () => {
  assert.strictEqual(slugify('DocuMate: Document Processing Automation!'), 'documate-document-processing-automation');
  assert.strictEqual(slugify('???'), 'project');
});
test('cleanUrl blocks bad schemes and credentials', () => {
  assert.strictEqual(cleanUrl('javascript:alert(1)'), null);
  assert.strictEqual(cleanUrl('https://user:pw@x.com'), null);
  assert.strictEqual(cleanUrl(''), '');
  assert.strictEqual(cleanUrl('https://example.com/a'), 'https://example.com/a');
});
test('cleanTags splits, trims and removes duplicates', () => {
  assert.deepStrictEqual(cleanTags('React, Node.js , react,'), ['React', 'Node.js']);
});
test('valid project passes', () => {
  const r = validateProject(good);
  assert.ok(r.ok, JSON.stringify(r.errors));
  assert.deepStrictEqual(r.data.techStack, ['React', 'Node.js']);
});
test('invalid projects are rejected', () => {
  assert.ok(validateProject({}).errors.title);
  assert.ok(validateProject({ ...good, course: 'nope' }).errors.course);
  assert.ok(validateProject({ ...good, githubUrl: 'https://gitlab.com/a/b' }).errors.githubUrl);
  assert.ok(validateProject({ ...good, githubUrl: '', liveUrl: '' }).errors.githubUrl);
  assert.ok(validateProject({ ...good, liveUrl: 'ftp://x.com' }).errors.liveUrl);
});
test('seo injection escapes HTML and JSON-LD', () => {
  const html = '<html><head><title>x</title><meta name="description" content="y" /></head><body></body></html>';
  const out = injectMeta(html, { title: 'A "quoted" <b>title</b>', description: 'd & e', url: 'https://x.com/p', jsonLd: { name: '</script><script>alert(1)</script>' } });
  assert.ok(!out.includes('<b>title</b>'));
  assert.ok(out.includes('&lt;b&gt;title&lt;/b&gt;'));
  assert.ok(!/<\/script><script>alert/.test(out));
  assert.ok(safeJson({ a: '<' }).includes('\\u003c'));
});
