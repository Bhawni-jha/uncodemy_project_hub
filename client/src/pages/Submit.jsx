import { useState } from 'react';
import { submitProject } from '../api';
import { TYPES, LEVELS, useTitle } from '../lib.jsx';

const EMPTY = { title: '', summary: '', description: '', studentName: '', course: '', level: '', projectType: '', techStack: '', liveUrl: '', githubUrl: '', website: '' };

function Field({ fields, k, label, hint, children }) {
  return (
    <label className={fields[k] ? 'bad' : ''}>{label}{children}{hint && <small>{hint}</small>}{fields[k] && <small className="err">{fields[k]}</small>}</label>
  );
}

export default function Submit({ courses }) {
  useTitle('Submit your project | Uncodemy Project Hub');
  const [f, setF] = useState(EMPTY);
  const [fields, setFields] = useState({});
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setFields({}); setMsg('');
    try { const r = await submitProject(f); setMsg(r.message || 'Sent for review'); setF(EMPTY); }
    catch (err) { setError(err.message); setFields(err.fields || {}); }
    setBusy(false);
  };

  return (
    <main className="page narrow">
      <h1>Submit your project</h1>
      <p className="muted">Share a project you built. We review every submission before it goes live.</p>
      {msg && <div className="okbox" role="status">{msg}</div>}
      {error && <div className="errbox" role="alert">{error}</div>}
      <form className="card form" onSubmit={submit} noValidate>
        <Field fields={fields} k="title" label="Project title"><input value={f.title} onChange={set('title')} maxLength={80} required /></Field>
        <Field fields={fields} k="summary" label="One-line summary" hint="20 to 200 characters"><textarea rows={2} value={f.summary} onChange={set('summary')} maxLength={200} /></Field>
        <Field fields={fields} k="description" label="Details (optional)" hint="What it does, how you built it"><textarea rows={4} value={f.description} onChange={set('description')} maxLength={3000} /></Field>
        <Field fields={fields} k="studentName" label="Your name"><input value={f.studentName} onChange={set('studentName')} maxLength={60} /></Field>
        <div className="row3">
          <Field fields={fields} k="course" label="Course"><select value={f.course} onChange={set('course')}><option value="">Choose</option>{courses.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></Field>
          <Field fields={fields} k="level" label="Level"><select value={f.level} onChange={set('level')}><option value="">Choose</option>{Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <Field fields={fields} k="projectType" label="Project type"><select value={f.projectType} onChange={set('projectType')}><option value="">Choose</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        </div>
        <Field fields={fields} k="techStack" label="Tech stack" hint="Separate with commas, e.g. React, Node.js, MongoDB"><input value={f.techStack} onChange={set('techStack')} /></Field>
        <Field fields={fields} k="githubUrl" label="GitHub link"><input type="url" value={f.githubUrl} onChange={set('githubUrl')} placeholder="https://github.com/you/project" /></Field>
        <Field fields={fields} k="liveUrl" label="Live demo link (optional)"><input type="url" value={f.liveUrl} onChange={set('liveUrl')} placeholder="https://" /></Field>
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={set('website')} />
        <p className="muted">Add a GitHub link or a live demo (or both).</p>
        <button className="btn pri" disabled={busy}>{busy ? 'Sending…' : 'Submit for review'}</button>
      </form>
    </main>
  );
}
