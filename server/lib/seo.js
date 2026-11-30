const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// JSON inside a <script> tag must not be able to close the tag
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

// Puts page-specific title / description / canonical / Open Graph / JSON-LD into the built index.html
function injectMeta(html, { title, description, url, jsonLd }) {
  const t = esc(title), d = esc(description), u = esc(url);
  const tags = [
    `<link rel="canonical" href="${u}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${u}" />`,
    `<meta property="og:type" content="website" />`,
    jsonLd ? `<script type="application/ld+json">${safeJson(jsonLd)}</script>` : '',
  ].join('\n    ');
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${t}</title>`)
    .replace(/<meta name="description"[^>]*>/i, `<meta name="description" content="${d}" />`)
    .replace('</head>', `    ${tags}\n  </head>`);
}

function projectJsonLd(p, siteUrl) {
  return {
    '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: p.title, description: p.summary,
    author: { '@type': 'Person', name: p.studentName }, keywords: (p.techStack || []).join(', '),
    url: `${siteUrl}/project/${p.slug}`, ...(p.githubUrl ? { codeRepository: p.githubUrl } : {}),
  };
}

module.exports = { injectMeta, projectJsonLd, esc, safeJson };
