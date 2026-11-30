import { useEffect, useState, useCallback } from 'react';
import { getProjects, getStats } from '../api';
import Card from '../components/Card.jsx';
import { TYPES, LEVELS, useTitle } from '../lib.jsx';

export default function Home({ courses }) {
  useTitle('Student Project Ideas: School, Final Year, IGNOU & Graduation Projects | Uncodemy');
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [course, setCourse] = useState('');
  const [level, setLevel] = useState('');
  const [sort, setSort] = useState('popular');
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (page, append) => {
    setLoading(true); setError('');
    const params = { page, sort };
    if (q.trim()) params.q = q.trim();
    if (type) params.type = type;
    if (course) params.course = course;
    if (level) params.level = level;
    try {
      const r = await getProjects(params);
      setItems((prev) => (append ? [...prev, ...r.items] : r.items));
      setMeta({ total: r.total, page: r.page, pages: r.pages });
    } catch (e) { setError(e.message); }
    setLoading(false);
  }, [q, type, course, level, sort]);

  useEffect(() => { const t = setTimeout(() => load(1, false), 300); return () => clearTimeout(t); }, [load]);
  useEffect(() => { getStats().then(setStats).catch(() => {}); }, []);

  const update = (p) => setItems((prev) => prev.map((x) => (x._id === p._id ? { ...x, ...p } : x)));
  const clear = () => { setQ(''); setType(''); setCourse(''); setLevel(''); setSort('popular'); };
  const active = q || type || course || level;

  return (
    <>
      <section className="hero">
        <h1>Student project ideas, built by Uncodemy students</h1>
        <p>Search real school, final year, IGNOU and graduation projects. Open the live demo, read the code, and learn to build it yourself.</p>
        <form className="searchbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects, e.g. python, react, chatbot" aria-label="Search projects" />
        </form>
        <div className="typechips" role="group" aria-label="Project type">
          {Object.entries(TYPES).map(([k, v]) => (
            <button key={k} className={type === k ? 'on' : ''} aria-pressed={type === k} onClick={() => setType(type === k ? '' : k)}>{v}</button>
          ))}
        </div>
        {stats && <p className="stats">{stats.projects} projects · {stats.upvotes} upvotes · {stats.courses} courses</p>}
      </section>

      <div className="filters" role="region" aria-label="Filters">
        <div className="fgroup">
          <button className={!course ? 'on' : ''} onClick={() => setCourse('')}>All courses</button>
          {courses.map((c) => <button key={c.slug} className={course === c.slug ? 'on' : ''} aria-pressed={course === c.slug} onClick={() => setCourse(course === c.slug ? '' : c.slug)}>{c.name}</button>)}
        </div>
        <div className="fselect">
          <label>Level
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="">Any level</option>
              {Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label>Sort
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="popular">Most upvoted</option><option value="new">Newest</option>
            </select>
          </label>
          {active && <button className="link" onClick={clear}>Clear filters</button>}
        </div>
      </div>

      <main className="page">
        {error && <div className="errbox" role="alert">{error}</div>}
        <p className="count">{loading && !items.length ? 'Loading projects…' : `${meta.total} project${meta.total === 1 ? '' : 's'}`}</p>
        {!loading && !items.length && !error && <div className="card empty">No projects match. Try fewer filters.</div>}
        <div className="grid">{items.map((p) => <Card key={p._id} project={p} courses={courses} onChange={update} />)}</div>
        {meta.page < meta.pages && <div className="more"><button className="btn" disabled={loading} onClick={() => load(meta.page + 1, true)}>{loading ? 'Loading…' : 'Load more'}</button></div>}
      </main>
    </>
  );
}
