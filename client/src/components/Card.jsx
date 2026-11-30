import { useState } from 'react';
import { vote } from '../api';
import { Link, LEVELS, TYPES, learnUrl } from '../lib.jsx';

export function UpvoteButton({ project, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const toggle = async () => {
    if (busy) return;
    setBusy(true); setErr('');
    const next = !project.votedByMe;
    onChange({ ...project, votedByMe: next, upvotes: project.upvotes + (next ? 1 : -1) }); // optimistic
    try {
      const r = await vote(project._id, next);
      onChange({ ...project, votedByMe: r.votedByMe, upvotes: r.upvotes });
    } catch (e) {
      onChange(project); // roll back
      setErr(e.status === 409 ? 'Already voted' : e.message);
    }
    setBusy(false);
  };
  return (
    <span className="votewrap">
      <button className={`vote ${project.votedByMe ? 'on' : ''}`} onClick={toggle} aria-pressed={project.votedByMe} aria-label={`Upvote ${project.title}`}>
        <span aria-hidden="true">▲</span> {project.upvotes}
      </button>
      {err && <small className="err" role="alert">{err}</small>}
    </span>
  );
}

export default function Card({ project: p, courses, onChange }) {
  const course = courses.find((c) => c.slug === p.course);
  return (
    <article className="card project">
      <div className="badges">
        {course && <span className="badge course" style={{ background: course.color }}>{course.name}</span>}
        <span className="badge level">{LEVELS[p.level]}</span>
        <span className="badge type">{TYPES[p.projectType]}</span>
        {p.sample && <span className="badge sample" title="Demo entry. Replace with real projects">Sample</span>}
        {p.featured && <span className="badge feat">Featured</span>}
      </div>
      <h3><Link to={`/project/${p.slug}`}>{p.title}</Link></h3>
      <p className="by">by {p.studentName}</p>
      <p className="sum">{p.summary}</p>
      <ul className="stack" aria-label="Tech stack">
        {p.techStack.slice(0, 5).map((t) => <li key={t}>{t}</li>)}
        {p.techStack.length > 5 && <li>+{p.techStack.length - 5}</li>}
      </ul>
      <div className="links">
        {p.liveUrl && <a className="btn sm" href={p.liveUrl} target="_blank" rel="noopener noreferrer nofollow">Live demo</a>}
        {p.githubUrl && <a className="btn sm" href={p.githubUrl} target="_blank" rel="noopener noreferrer nofollow">GitHub</a>}
        <UpvoteButton project={p} onChange={onChange} />
      </div>
      {course && <a className="btn pri block" href={learnUrl(course, p.slug)} target="_blank" rel="noopener">Is project ko banana seekho</a>}
    </article>
  );
}
