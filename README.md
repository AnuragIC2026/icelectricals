# IC Electric — E-Commerce Project

See **PROJECT_PROGRESS.md** for full status, decisions and the next phase to
run — it's the source of truth for every future Claude session on this
project.

## Quick start

**Frontend** (React + Vite — works standalone with its own placeholder data):

```bash
cd frontend
npm install
npm run dev
```

Then open the URL Vite prints (typically http://localhost:5173).

**Backend** lives in its own repo, `AnuragIC2026/icelectricalsbackend`
(Node.js + Express + MySQL API):

```bash
cd backend
npm install
cp .env.example .env   # then edit with your MySQL credentials
npm run db:schema      # create tables
npm run db:seed        # seed the same placeholder catalog the frontend uses
npm run dev
```

See `backend/README.md` for full setup details, demo login credentials, and
an API endpoint reference.

## Demo preview (GitHub Pages)

`npm run build:demo` builds a version that needs no backend: API calls are
answered in the browser from `src/demo/snapshot.json` (real responses
recorded from the backend with sample data). It's published to the
`gh-pages` branch and served at https://anuragic2026.github.io/icelectricals/.
Demo builds only — normal `npm run build` never includes the demo code.

## Deploying the frontend to Hostinger

The frontend is a static site: build it, upload `dist/`.

1. Deploy the backend first (see the backend repo's README) and note its URL,
   e.g. `https://api.yourdomain.com`.
2. In `frontend/`, create `.env.production`:
   ```
   VITE_API_URL=https://api.yourdomain.com/api
   VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   ```
3. `npm ci && npm run build`
4. Upload **the contents of** `frontend/dist/` (including the hidden
   `.htaccess`) into the domain's `public_html/` via hPanel File Manager or
   FTP. `.htaccess` makes direct links like `/shop` or `/product/...` work on
   refresh, forces HTTPS and sets caching.
5. In the backend's environment, set `CORS_ORIGIN` to this site's exact URL
   (`https://yourdomain.com,https://www.yourdomain.com`) and restart it.

Alternatively, hPanel's Node.js app / Git deployment can build straight from
this repo: root `frontend`, build `npm run build`, output `dist`.

## Structure

```
ecommerce-project/
├── PROJECT_PROGRESS.md   ← read this first, every session
├── frontend/              ← React + Vite + JS app
└── backend/               ← Node.js + Express + MySQL API
```
