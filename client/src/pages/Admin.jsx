import { useEffect, useState, useCallback } from 'react';
import { adminList, adminPatch, adminDelete } from '../api';
import { useTitle } from '../lib.jsx';

export default function Admin() {
  useTitle('Admin | Uncodemy Project Hub');
  const [key, setKey] = useState(() => sessionStorage.getItem('ph_admin') || '');
  const [authed, setAuthed] = useState(false);
  const [status, setStatus] = useState('pending');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!key) return;
    try { setRows(await adminList(key, status)); setAuthed(true); setError(''); sessionStorage.setItem('ph_admin', key); }
    catch (e) { setAuthed(false); setError(e.message); }
  }, [key, status]);
  useEffect(() => { load(); }, [load]);

  const act = async (fn) => { try { await fn(); load(); } catch (e) { setError(e.message); } };

  if (!authed) {
    return (
      <main className="page narrow">
        <h1>Admin</h1>
        <form className="card form" onSubmit={(e) => { e.preventDefault(); load(); }}>
          <label>Admin key<input type="password" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" /></label>
          {error && <div className="errbox" role="alert">{error}</div>}
          <button className="btn pri">Sign in</button>
        </form>
      </main>
    );
  }
  return (
    <main className="page">
      <h1>Admin</h1>
      <div className="fgroup">
        {['pending', 'approved', 'rejected'].map((s) => <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>{s}</button>)}
        <button className="link" onClick={() => { sessionStorage.removeItem('ph_admin'); setKey(''); setAuthed(false); }}>Sign out</button>
      </div>
      {error && <div className="errbox" role="alert">{error}</div>}
      {!rows.length && <p className="count">Nothing here.</p>}
      <div className="adminlist">
        {rows.map((p) => (
          <div key={p._id} className="card">
            <h3>{p.title} {p.sample && <span className="badge sample">Sample</span>}</h3>
            <p className="by">{p.studentName} · {p.course} · {p.level} · {p.projectType}</p>
            <p>{p.summary}</p>
            <p className="muted">{p.techStack.join(', ')}</p>
            <p className="muted">{p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noopener noreferrer nofollow">{p.githubUrl}</a>} {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer nofollow">{p.liveUrl}</a>}</p>
            <div className="links">
              {p.status !== 'approved' && <button className="btn sm pri" onClick={() => act(() => adminPatch(key, p._id, { status: 'approved' }))}>Approve</button>}
              {p.status !== 'rejected' && <button className="btn sm" onClick={() => act(() => adminPatch(key, p._id, { status: 'rejected' }))}>Reject</button>}
              <button className="btn sm" onClick={() => act(() => adminPatch(key, p._id, { featured: !p.featured }))}>{p.featured ? 'Unfeature' : 'Feature'}</button>
              <button className="btn sm danger" onClick={() => window.confirm('Delete this project?') && act(() => adminDelete(key, p._id))}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
