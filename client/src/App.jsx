import { useEffect, useState } from 'react';
import { getCourses } from './api';
import { Link, usePath, useTitle } from './lib.jsx';
import Home from './pages/Home.jsx';
import Detail from './pages/Detail.jsx';
import Submit from './pages/Submit.jsx';
import Admin from './pages/Admin.jsx';

function NotFound() {
  useTitle('Page not found | Uncodemy Project Hub');
  return <main className="page"><div className="card empty">Page not found. <Link to="/">Go to all projects</Link></div></main>;
}

export default function App() {
  const path = usePath();
  const [courses, setCourses] = useState([]);
  useEffect(() => { getCourses().then(setCourses).catch(() => {}); }, []);

  let page;
  if (path === '/') page = <Home courses={courses} />;
  else if (path.startsWith('/project/')) page = <Detail slug={decodeURIComponent(path.slice(9))} courses={courses} />;
  else if (path === '/submit') page = <Submit courses={courses} />;
  else if (path === '/admin') page = <Admin />;
  else page = <NotFound />;

  return (
    <>
      <header className="top">
        <Link to="/" className="brand">Project<span>Hub</span></Link>
        <nav aria-label="Main">
          <Link to="/">Projects</Link>
          <Link to="/submit" className="btn pri sm">Submit your project</Link>
        </nav>
      </header>
      {page}
      <footer className="foot">Student Project Showcase Hub · Projects built by Uncodemy students</footer>
    </>
  );
}
