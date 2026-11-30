import { useEffect, useState } from 'react';

// ---- tiny router (no extra dependency) ----
export function navigate(to) {
  history.pushState({}, '', to);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0 });
}
export function usePath() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const f = () => setPath(location.pathname);
    window.addEventListener('popstate', f);
    return () => window.removeEventListener('popstate', f);
  }, []);
  return path;
}
export function Link({ to, children, ...rest }) {
  return (
    <a href={to} {...rest} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); navigate(to); }}>
      {children}
    </a>
  );
}

export const TYPES = { school: 'School project', 'final-year': 'Final year', ignou: 'IGNOU project', graduation: 'Graduation project' };
export const LEVELS = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

// "Is project ko banana seekho" link, with UTM tags so you can see which projects send students to courses
export function learnUrl(course, slug) {
  try {
    const u = new URL(course.url);
    u.searchParams.set('utm_source', 'project-hub');
    u.searchParams.set('utm_medium', 'learn-button');
    u.searchParams.set('utm_campaign', slug);
    return u.href;
  } catch { return course.url; }
}

export function useTitle(title) {
  useEffect(() => { if (title) document.title = title; }, [title]);
}
