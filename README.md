# Job Application Tracker — Frontend

React (Vite) kanban board for the job tracker API.

## Local setup

```bash
npm install
cp .env.example .env   # then set VITE_API_URL to your backend URL
npm run dev
```

Runs at `http://localhost:5173`.

## Environment variables

- `VITE_API_URL` — the backend's base URL. Locally: `http://127.0.0.1:8000`.
  In production: your Render URL, e.g. `https://job-tracker-api.onrender.com`.

## Deploy to Vercel

1. Push this repo to GitHub.
2. On vercel.com: Add New → Project → import this repo.
3. Framework preset: Vite (auto-detected).
4. In Environment Variables, add `VITE_API_URL` = your deployed backend URL.
5. Deploy.

Remember to also add this frontend's final `.vercel.app` URL to the backend's
`CORS_ALLOWED_ORIGINS` on Render, or the API will reject requests from it.
"# job-tracker-frontend" 
