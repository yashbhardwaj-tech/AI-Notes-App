# AI Notes App

A full stack notes app. Users sign up, write notes, organise them with tags, search them, and use AI to **summarise a note** or **ask questions about it**.

**Live demo:** https://ai-notes-app-xi-nine.vercel.app (first load can take ~50 seconds while the free backend wakes up)

> **Try the demo - no signup needed:** click **Try the demo** in the live app to explore **7 sample notes** instantly (search, tags, AI summaries, Ask AI). Live: https://ai-notes-app-xi-nine.vercel.app/

> The backend runs on a free plan that sleeps when idle, so the first request can take about 50 seconds.

## Features
- **Try the demo (no signup)**: explore 7 sample notes instantly
  - Sign up and log in with JWT authentication; passwords hashed with bcrypt
- Create, edit and delete notes
- Tag each note as **Work**, **Study** or **Personal**
- Search notes by title or content (debounced), and filter by tag
- **AI Summary**: a 3-point summary from Google Gemini, saved so it loads instantly next time
- **Ask AI**: answers questions using only the note's own content
- Each user can only see and change their own notes
- Works on desktop and mobile

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19, TypeScript, React Router, Vite |
| Backend | Node.js, Express 5, TypeScript |
| Database | PostgreSQL (`pg`, parameterised SQL) |
| Auth | JSON Web Tokens, bcrypt |
| AI | Google Gemini API (`@google/genai`) |
| Hosting | Vercel (frontend), Render (backend), Neon (PostgreSQL) |

## Architecture

```
Browser (React on Vercel)
        │  HTTPS + "Authorization: Bearer <JWT>"
        ▼
Express API (Render) ── routes → controllers → services
        │                                   │
        ▼                                   ▼
PostgreSQL (Neon)                     Gemini API
```

- **Routes** connect URLs to functions.
- **Controllers** validate the input and send the response.
- **Services** hold the database and AI logic.
- One error middleware turns every error into `{ "message": "..." }` with the right status code.
- The Gemini key stays on the server; the browser never sees it.

## Database

```
users (1) ──< notes (many)
```

| Table | Columns |
|---|---|
| `users` | `id` (PK), `name`, `email` (UNIQUE), `password_hash`, `created_at` |
| `notes` | `id` (PK), `user_id` (FK → users, ON DELETE CASCADE), `title`, `content`, `tag` (CHECK), `summary`, `created_at`, `updated_at` |

The server creates the tables on startup if they are missing ([schema.sql](backend/src/db/schema.sql)).

## API

All `/api/notes` routes need `Authorization: Bearer <token>`.

| Method | URL | Description |
|---|---|---|
| GET | `/api/health` | Server status (used by the host's health check) |
| POST | `/api/auth/signup` | Create an account, returns `{ user, token }` |
| POST | `/api/auth/login` | Log in, returns `{ user, token }` |
| GET | `/api/auth/me` | The logged-in user |
| GET | `/api/notes?search=&tag=` | List my notes, with optional search and tag filter |
| GET | `/api/notes/:id` | One note |
| POST | `/api/notes` | Create a note `{ title, content, tag }` |
| PUT | `/api/notes/:id` | Replace a note (clears its saved summary) |
| DELETE | `/api/notes/:id` | Delete a note |
| POST | `/api/notes/:id/summary` | AI summary (cached after the first call) |
| POST | `/api/notes/:id/ask` | Ask AI a question `{ question }` |

## Security

- Passwords are hashed with bcrypt and never stored or returned.
- Every notes query includes `user_id`, so users can't reach each other's notes (they get a 404).
- Parameterised queries (`$1, $2`) prevent SQL injection.
- CORS allows only the frontend's URL.
- Login gives the same error for an unknown email and a wrong password.
- Secrets live in environment variables and never in Git.

## Run it locally

You need Node.js 22+ and PostgreSQL.

```bash
git clone https://github.com/yashbhardwaj-tech/ai-notes-app.git
cd ai-notes-app

# Backend (http://localhost:5000)
cd backend
cp .env.example .env      # then fill in DATABASE_URL, JWT_SECRET, GEMINI_API_KEY
npm install
npm run dev

# Frontend (http://localhost:5173), in a second terminal
cd frontend
cp .env.example .env
npm install
npm run dev
```

Get a free Gemini key at https://aistudio.google.com/apikey.

## Deployment

- **Database:** Neon. Its connection string goes in the backend's `DATABASE_URL`.
- **Backend:** Render, using [render.yaml](render.yaml) (root `backend`, health check `/api/health`).
- **Frontend:** Vercel (root `frontend`, `VITE_API_URL` = backend URL + `/api`). [vercel.json](frontend/vercel.json) sends every path to `index.html` so page refreshes work.

## Project structure

```
ai-notes-app/
├── backend/src/
│   ├── routes/        URL → controller
│   ├── controllers/   input checks + responses
│   ├── services/      SQL and Gemini calls
│   ├── middleware/    requireAuth, errorHandler
│   ├── db/            connection pool + schema.sql
│   └── utils/         AppError
└── frontend/src/
    ├── api/           fetch wrapper + API functions
    ├── context/       logged-in user (AuthProvider, useAuth)
    ├── hooks/         useNotes, useNoteEditor, useAi, useDebounce
    ├── components/    NavBar, NoteCard, AiPanel, ProtectedRoute
    └── pages/         Login, Signup, Notes, NoteEditor
```
