# Student Project Showcase Hub (MERN)

One place for all Uncodemy student projects. Built for students searching for "school project", "final project", "IGNOU project" and "graduation project" ideas.

## Features
- **Project cards:** title, course badge, student name, tech stack, level and project type
- **Filters:** course, level, project type (school / final year / IGNOU / graduation), sort (popular / newest), search
- **Live demo + GitHub buttons** (shown only when the project has them)
- **Upvotes:** one vote per visitor per project, with undo
- **"Is project ko banana seekho"** button: opens the matching Uncodemy course page (with UTM tags to measure clicks)
- **Submit a project:** students send a project, an admin approves it before it appears
- **Admin page** (`/admin`) to approve, reject, feature and delete projects
- **SEO:** each project page gets its own title, description, canonical URL and JSON-LD from the server, plus `sitemap.xml` and `robots.txt`

## Setup
Node 18+ and MongoDB (local or Atlas).
```bash
cd server
cp .env.example .env        # set ADMIN_KEY and SITE_URL
npm install
npm run seed                # sample projects (marked "Sample" in the UI)
npm run dev                 # http://localhost:5000

cd ../client
npm install
npm run dev                 # http://localhost:5173
```

### Production (one server)
```bash
cd client && npm run build
cd ../server && NODE_ENV=production npm start   # serves client/dist and the API
```

## Customise
- **Courses and course page links:** `server/config/courses.json`. The Python, Data Science and AI links point to their course pages. The other courses point to `https://uncodemy.com/all-courses`: replace each `url` with the exact course page.
- **Sample data:** `npm run seed` replaces only the projects marked `sample: true`. Delete them when real projects arrive (Admin page).

## API
- `GET /api/projects?q=&course=&level=&type=&sort=popular|new&page=1`
- `GET /api/projects/:slug` (with related projects)
- `POST /api/projects` submit (goes to `pending`)
- `POST|DELETE /api/projects/:id/vote` with header `x-voter-id: <uuid>`
- `GET /api/courses`, `GET /api/stats`
- Admin (header `x-admin-key`): `GET /api/admin/projects?status=pending`, `PATCH /api/admin/projects/:id`, `DELETE /api/admin/projects/:id`

## Tests
```bash
cd server && npm test     # validation, slug and SEO helper tests (no database needed)
```

## Notes
- **Votes are anonymous:** one vote per browser id, so a determined person can cheat by clearing storage. Rate limits slow this down. Add student login if votes will decide prizes.
- **Admin key:** a single shared key in `.env`. Fine for a small team; use real accounts for anything bigger. Admin routes are disabled if `ADMIN_KEY` is empty.
- **Links:** submitted URLs must be http(s), and the GitHub field must be on github.com. Review live demo links before approving.
- Use HTTPS and set `TRUST_PROXY=1` when deployed behind a proxy so rate limits see real IPs.
