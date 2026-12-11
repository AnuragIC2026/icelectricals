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

`npm run build:demo` and `npm run build:demo-admin` build versions that need no backend: API calls are
answered in the browser from `src/demo/snapshot.json` (real responses
recorded from the backend with sample data). It's published to the
`gh-pages` branch and served at https://anuragic2026.github.io/icelectricals/ (store) and
https://anuragic2026.github.io/icelectricals/admin/ (admin).
Demo builds only — normal `npm run build` never includes the demo code.

## Store + admin = two sites from one codebase

| Site | URL | Build | Output |
|---|---|---|---|
| Store | `https://icelectricalsguwahati.com` | `npm run build` (reads `.env.production`) | `dist/` |
| Admin | `https://icadmin.icelectricalsguwahati.com` | `npm run build:admin` (reads `.env.admin`) | `dist-admin/` |

The admin build contains only the admin panel (routes at its root:
`/login`, `/dashboard`, `/orders`…) and the store build contains no admin
code. Local: `npm run dev` (store, :5173) and `npm run dev:admin` (admin, :5174).

## SEO

- **Per page in the browser:** `src/seo/Seo.jsx` (`useSeo(...)` in every
  store page) sets title, description, canonical, Open Graph/Twitter and
  JSON-LD (ElectronicsStore, WebSite, Product, BreadcrumbList). Cart,
  checkout, account, search and placeholder pages are `noindex`.
- **At build time:** `npm run build` also runs `scripts/prerender-seo.mjs`,
  which reads the catalogue from the live API and writes real HTML for the
  home page, `/shop`, every category and every product (so Google, WhatsApp
  and Facebook see the right title, price and content without JavaScript),
  plus `sitemap.xml` and `robots.txt`.
- **Rebuild + re-upload after adding or editing products**, or new products
  won't have SEO pages / sitemap entries. (Or run `npm run seo` against an
  existing `dist/`.)
- All SEO wording and the business name/address/phone live in
  `src/seo/meta.js`. Keep NAP identical to the Google Business Profile.
- After launch: submit `https://icelectricalsguwahati.com/sitemap.xml` in
  Google Search Console.

## Deploying the frontend to Hostinger

1. Deploy the backend first (see the backend repo's README), e.g. at
   `https://api.icelectricalsguwahati.com`.
2. In `frontend/`, create `.env.production` **and** `.env.admin`, both with:
   ```
   VITE_API_URL=https://api.icelectricalsguwahati.com/api
   VITE_STORE_URL=https://icelectricalsguwahati.com
   VITE_ADMIN_URL=https://icadmin.icelectricalsguwahati.com
   VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   ```
3. `npm ci && npm run build:all` (the backend must be reachable — the build
   pulls the product list from it to generate SEO pages and the sitemap)
4. hPanel → Domains → **Subdomains**: create `admin`. Note its folder
   (e.g. `public_html/admin` or `domains/icadmin.icelectricalsguwahati.com/public_html`).
5. Upload the **contents** of `dist/` (including hidden `.htaccess`) to the
   main domain's `public_html/`, and the contents of `dist-admin/` to the
   admin subdomain's folder. If the admin folder sits inside the store's
   `public_html/`, that's fine — each has its own `.htaccess`.
6. Backend env: `CORS_ORIGIN=https://icelectricalsguwahati.com,https://www.icelectricalsguwahati.com,https://icadmin.icelectricalsguwahati.com`
   then restart the API.
7. Recommended: open `dist-admin/.htaccess` (source: `public-admin/.htaccess`)
   and enable the IP allow-list or password prompt at the bottom.

The admin site sends `noindex` (meta tag, `X-Robots-Tag` header and a
blocking `robots.txt`) so it never shows up in Google.

## Structure

```
ecommerce-project/
├── PROJECT_PROGRESS.md   ← read this first, every session
├── frontend/              ← React + Vite + JS app
└── backend/               ← Node.js + Express + MySQL API
```
