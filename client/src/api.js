const j = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || 'Request failed'); e.fields = data.fields; e.status = res.status; throw e; }
  return data;
};

export function voterId() {
  try {
    let id = localStorage.getItem('ph_voter');
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('ph_voter', id); }
    return id;
  } catch { return '00000000-0000-4000-8000-000000000000'; }
}
const h = () => ({ 'x-voter-id': voterId() });
const json = { 'Content-Type': 'application/json' };

export const getCourses = () => fetch('/api/courses').then(j);
export const getStats = () => fetch('/api/stats').then(j);
export const getProjects = (p) => fetch(`/api/projects?${new URLSearchParams(p)}`, { headers: h() }).then(j);
export const getProject = (slug) => fetch(`/api/projects/${encodeURIComponent(slug)}`, { headers: h() }).then(j);
export const vote = (id, on) => fetch(`/api/projects/${id}/vote`, { method: on ? 'POST' : 'DELETE', headers: h() }).then(j);
export const submitProject = (body) => fetch('/api/projects', { method: 'POST', headers: json, body: JSON.stringify(body) }).then(j);

const a = (key) => ({ 'x-admin-key': key });
export const adminList = (key, status) => fetch(`/api/admin/projects?status=${status}`, { headers: a(key) }).then(j);
export const adminPatch = (key, id, body) => fetch(`/api/admin/projects/${id}`, { method: 'PATCH', headers: { ...json, ...a(key) }, body: JSON.stringify(body) }).then(j);
export const adminDelete = (key, id) => fetch(`/api/admin/projects/${id}`, { method: 'DELETE', headers: a(key) }).then(j);
