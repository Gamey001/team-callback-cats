# Deploying Smart Sitter

There are two supported topologies. **Option A (single service)** is the simplest
and avoids cross-site cookie/CORS issues, because one Express server serves both
the API and the React build. **Option B (split)** hosts the frontend and backend
separately and needs a couple of code tweaks (documented below).

---

## Before you deploy (both options)

1. **MongoDB** — create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas),
   add a database user, allow network access (`0.0.0.0/0` for hosted platforms),
   and copy the connection string.
2. **OpenAI** — create an API key at https://platform.openai.com/api-keys and make
   sure the account has billing/credits (vision calls use `gpt-4o-mini`).
3. **AWS S3** (image uploads) — create a bucket, an IAM user with
   `s3:PutObject`/`s3:GetObject`, and make the `media/images/*` objects publicly
   readable (the AI reads photos by URL, so they must be reachable).
4. Push the repo to GitHub.

Environment variables used by the server:

| Var | Purpose |
|-----|---------|
| `JWT_SECRET` | Signs auth tokens |
| `MONGO_URI` | MongoDB Atlas connection string |
| `OPENAI_API_KEY` | OpenAI access |
| `OPENAI_MODEL` | optional, defaults to `gpt-4o-mini` |
| `REACT_APP_BUCKET_NAME` / `REACT_APP_REGION` / `REACT_APP_ACCESS_ID` / `REACT_APP_ACCESS_KEY` | AWS S3 |
| `NODE_ENV` | set to `production` |
| `PORT` | injected by the host |

---

## Option A — Single service (recommended)

Express serves the compiled React app in production (`server/app.js` serves
`client/build`). Works on Render, Railway, Heroku, Fly.io, etc.

### Render
1. New → **Web Service** → connect your GitHub repo.
2. **Root Directory:** leave blank (repo root).
3. **Build Command:**
   ```bash
   cd client && npm install && npm run build && cd ../server && npm install
   ```
4. **Start Command:**
   ```bash
   cd server && npm start
   ```
5. **Environment:** add every variable from the table above, with
   `NODE_ENV=production`. (Render sets `PORT` automatically.)
6. Deploy. Your whole app is served from the single Render URL.

### Heroku (equivalent)
Add a root `package.json` build hook or use the same commands via a `Procfile`:
```
web: cd server && npm start
```
and a `heroku-postbuild` script that builds the client, then set the same config
vars with `heroku config:set ...`.

---

## Option B — Split: Vercel (frontend) + Render (backend)

Use this if you want the React app on Vercel's CDN. Because auth uses an
**httpOnly cookie**, a cross-origin split requires two small backend changes:

1. **Enable CORS with credentials.** In `server/app.js` add:
   ```js
   const cors = require("cors"); // npm i cors (in server/)
   app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
   ```
2. **Make the auth cookie cross-site.** In `server/controllers/auth.js`, update both
   `res.cookie("token", ...)` calls:
   ```js
   res.cookie("token", token, {
     httpOnly: true,
     maxAge: secondsInWeek * 1000,
     sameSite: "none",
     secure: true,
   });
   ```

### Backend on Render
- New → **Web Service**, **Root Directory:** `server`
- Build: `npm install` · Start: `npm start`
- Env vars from the table + `CLIENT_URL=https://<your-vercel-app>.vercel.app`
- Note the backend URL, e.g. `https://smart-sitter-api.onrender.com`.

### Frontend on Vercel
- New Project → import repo → **Root Directory:** `client`
- Framework preset: **Create React App** (build `npm run build`, output `build`)
- The client calls relative paths (`/pets`, `/auth/...`). Point them at the API by
  either:
  - adding a `vercel.json` rewrite in `client/`:
    ```json
    { "rewrites": [{ "source": "/(auth|users|pets|checkins|profile|requests|upload)/:path*",
                     "destination": "https://smart-sitter-api.onrender.com/$1/:path*" }] }
    ```
  - **or** introduce a `REACT_APP_API_URL` env var and prefix the `fetch` calls.
- Deploy.

---

## Smoke test after deploy
1. Register a user, log in.
2. Go to **Smart Match** → add a pet with a photo → confirm an AI analysis appears.
3. Mark a second user as available (sitter), then **Find compatible sitters**.
4. Go to **Check-ins** → post notes + photos → confirm the AI daily report renders.

If AI sections are blank, check the server logs for
`AI pet analysis failed` / `AI check-in summary failed` — usually a missing
`OPENAI_API_KEY`, no billing, or photos that aren't publicly reachable.
