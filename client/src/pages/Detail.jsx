import { useEffect, useState } from 'react';
import { getProject } from '../api';
import Card, { UpvoteButton } from '../components/Card.jsx';
import { Link, LEVELS, TYPES, learnUrl, useTitle } from '../lib.jsx';

export default function Detail({ slug, courses }) {
  const [p, setP] = useState(null);
  const [error, setError] = useState('');
  useTitle(p ? `${p.title} by ${p.studentName} | Uncodemy Project Hub` : 'Project | Uncodemy Project Hub');

  useEffect(() => {
    setP(null); setError('');
    getProject(slug).then(setP).catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <main className="page"><div className="card empty">{error}. <Link to="/">Back to all projects</Link></div></main>;
  if (!p) return <main className="page"><p className="count">Loading…</p></main>;
  const course = courses.find((c) => c.slug === p.course);

  return (
    <main className="page detail">
      <p><Link to="/">&larr; All projects</Link></p>
      <div className="card">
        <div className="badges">
          {course && <span className="badge course" style={{ background: course.color }}>{course.name}</span>}
          <span className="badge level">{LEVELS[p.level]}</span>
          <span className="badge type">{TYPES[p.projectType]}</span>
          {p.sample && <span className="badge sample">Sample</span>}
        </div>
        <h1>{p.title}</h1>
        <p className="by">by {p.studentName}</p>
        <p className="lead">{p.summary}</p>
        {p.description && <p className="desc">{p.description}</p>}
        <h2>Tech stack</h2>
        <ul className="stack">{p.techStack.map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="links big">
          {p.liveUrl && <a className="btn pri" href={p.liveUrl} target="_blank" rel="noopener noreferrer nofollow">Live demo</a>}
          {p.githubUrl && <a className="btn" href={p.githubUrl} target="_blank" rel="noopener noreferrer nofollow">View code on GitHub</a>}
          <UpvoteButton project={p} onChange={(x) => setP({ ...p, ...x })} />
        </div>
        {course && (
          <div className="cta">
            <div><b>Want to build this yourself?</b><p>Learn the skills for this project in the {course.name} course at Uncodemy.</p></div>
            <a className="btn pri" href={learnUrl(course, p.slug)} target="_blank" rel="noopener">Is project ko banana seekho</a>
          </div>
        )}
      </div>
      {p.related.length > 0 && (
        <>
          <h2 className="rel">More {course ? course.name : ''} projects</h2>
          <div className="grid">{p.related.map((r) => <Card key={r._id} project={{ ...r, votedByMe: false }} courses={courses} onChange={() => {}} />)}</div>
        </>
      )}
    </main>
  );
}
