# Mohamed Al Ali Academy

A premium video-learning platform (MasterClass-style concept, fully original content and design) with a **separated backend and frontend**.

## Structure

```
mohamed-al-ali/
├── backend/                  # Node.js / Express REST API
│   ├── server.js             # Entry point (serves API + static frontend)
│   ├── package.json
│   ├── routes/
│   │   ├── courses.js        # GET /api/courses, /api/courses/:id (filters: category, featured, q)
│   │   ├── categories.js     # GET /api/categories, /api/categories/:id
│   │   ├── auth.js           # POST /api/auth/signup, /login · GET /api/auth/me (JWT + bcrypt)
│   │   └── contact.js        # POST /api/contact
│   ├── middleware/auth.js    # requireAuth JWT middleware
│   └── data/
│       ├── categories.json   # 11 categories (EN + AR names)
│       ├── courses.json      # 12 courses with full lesson lists
│       ├── users.json        # created automatically on first signup
│       └── messages.json     # created automatically on first contact message
└── frontend/                 # Static frontend (HTML/CSS/JS, talks to the API)
    ├── index.html            # Home: hero, categories, featured, how-it-works, CTA
    ├── browse.html           # All classes + category filter + search
    ├── course.html           # Class detail: trailer, lessons, instructor, related
    ├── pricing.html          # Membership plans (AED)
    ├── about.html            # Story + principles
    ├── contact.html          # Contact form → API
    ├── login.html            # Auth → API
    ├── signup.html           # Auth → API
    ├── 404.html
    ├── css/styles.css        # Full design system
    └── js/                   # api.js (shared), main.js, browse.js, course.js
```

## Run locally

```bash
cd backend
npm install
npm start          # http://localhost:3000
```

The backend serves the frontend statically with clean URLs (`/browse`, `/course?id=...`), so one process runs everything.

## Environment variables

Create `backend/.env`:

```
PORT=3000
JWT_SECRET=some-long-random-string
CORS_ORIGIN=*        # lock to your domain in production
```

## Deploy on Render (same workflow as your other projects)

1. Push the repo to GitHub.
2. New Web Service → root directory: `backend` → build: `npm install` → start: `npm start`.
3. Add `JWT_SECRET` in Render environment variables.
4. Point your Namecheap domain at the Render service.

## Swapping to MongoDB later

Data is loaded from JSON files in `backend/data/`. To move to MongoDB Atlas:
- Replace the `require('../data/courses.json')` reads with Mongoose models.
- Replace `loadUsers/saveUsers` in `routes/auth.js` with a `User` model.
The API shapes stay the same, so the frontend needs zero changes.

## Notes

- Trailer/lesson video playback is stubbed — connect Vimeo, Mux, or unlisted YouTube embeds per lesson (add a `videoUrl` field per lesson in `courses.json`).
- Contact route has a TODO hook for Brevo transactional email (same pattern as Legacy Equestrian).
- Payments (Stripe) would attach to the `plan` field on users.
