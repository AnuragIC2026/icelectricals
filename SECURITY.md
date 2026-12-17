# IC Electricals — Security

Audit date: 9 December 2026. Scope: storefront (`icelectricals`), admin
(`admin.<domain>` build), API (`icelectricalsbackend`), Hostinger setup.
Measured against the OWASP Top 10:2025, Razorpay's integration security
guidance and India's CERT-In directions.

---

## 1. What was found and fixed

| # | Severity | Issue | Fix |
|---|----------|-------|-----|
| 1 | Critical | Payment verification proved a Razorpay payment was genuine but not that it belonged to the order — a ₹999 payment could mark a ₹6,100 order as paid. | Verification is bound to the Razorpay order created for that exact order (`payments.provider_order_id`); constant-time signature check. |
| 2 | Critical | Razorpay webhook accepted **unsigned** calls when `RAZORPAY_WEBHOOK_SECRET` was unset → anyone could mark orders paid. | Unsigned webhooks rejected unless `NODE_ENV=development`. |
| 3 | Critical | Forgot-password returned the reset token in the API response whenever `NODE_ENV` wasn't exactly `production` → takeover of any account, incl. admin. | Token returned only when `NODE_ENV=development`. All dev shortcuts are off by default. |
| 4 | High | Sessions trusted the token alone: disabled customers and demoted admins kept access for up to 7 days; password change didn't log out other devices. | Every request re-checks the account in the DB (status, role); password change/reset revokes older sessions. Admin sessions last 12 h. |
| 5 | High | Seed script creates an admin with a password published in the repo. | Seed refuses to run unless `NODE_ENV=development`. |
| 6 | High | No rate limiting → password guessing, credential stuffing, coupon guessing, floods. | Limits on login (per IP + per account), sign-up, password reset, coupon checks, orders, and the whole API. |
| 7 | Medium | Server would start with a missing/weak `JWT_SECRET`. | Refuses to start in production unless `JWT_SECRET` ≥ 32 random chars and `CORS_ORIGIN` set. |
| 8 | Medium | Internal errors (SQL messages) shown to visitors unless `NODE_ENV=production`; 404 echoed the URL. | Details only in development; generic 404. |
| 9 | Medium | Login timing revealed whether an email is registered; "disabled" message shown without the password. | Constant-time path for unknown emails; "disabled" only after a correct password. bcrypt cost 10 → 12. JWT algorithm pinned (HS256). |
| 10 | Medium | No browser security headers on the store/admin. | CSP (only own scripts + Razorpay), HSTS, X-Frame-Options/frame-ancestors, nosniff, Referrer-Policy, Permissions-Policy; hidden files (`.env`, `.git`) blocked. |
| 11 | Medium | Vulnerable dependencies (body-parser, follow-redirects, qs). | Updated — backend `npm audit`: 0 vulnerabilities. |
| 12 | Low | Cart crashed on MariaDB; unbounded pagination; JSON body size unset. | Fixed; 100 kb JSON limit; page/limit clamped. |

Checked and already fine: all SQL uses placeholders (no injection); customers
can only see/change their own orders, addresses, cart; all admin routes need
an admin; product/price/total are computed on the server; image uploads are
type-checked from file bytes, 4 MB max, no SVG; passwords hashed; CORS
restricted to the store/admin origins; React escapes all text (no raw HTML).

Tests (run against the API in production mode): 27 attack tests pass —
forged/“alg:none” tokens, role tampering, payment replay, tampered
signatures, fake webhooks, cross-customer access, brute force, coupon
guessing, session revocation, seed/startup guards. Browser check: 14 store,
checkout and admin screens under the CSP with 0 violations; foreign and
inline scripts blocked; Razorpay allowed.

---

## 2. Launch checklist (must do)

**Server settings (Hostinger → Node.js app → Environment variables)**
- [ ] `NODE_ENV=production`
- [ ] `JWT_SECRET` — new, random, 48+ chars:
      `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`
- [ ] `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` (live keys only at go-live)
- [ ] `RAZORPAY_WEBHOOK_SECRET` — set the same value in Razorpay Dashboard → Webhooks
- [ ] `CORS_ORIGIN=https://icelectricalsguwahati.com,https://www.icelectricalsguwahati.com,https://icadmin.icelectricalsguwahati.com`
- [ ] Run `npm run db:migrate`. **Never run `db:seed` on the live database.**

**Accounts**
- [ ] Create the real admin: register on the store with a work email and a
      long unique password, then set `role = 'admin'` for that user in
      phpMyAdmin. One admin account per person — no shared logins.
- [ ] Turn on 2-step verification for: Hostinger, GitHub, Razorpay, the
      domain registrar, and the email inboxes behind them. **A stolen
      hosting or GitHub login is the most likely way a small store gets
      hacked — more likely than a code bug.**
- [ ] Keep both GitHub repos private at launch.

**Hosting**
- [ ] SSL (free) active on the main domain, `www`, `admin` and `api`
      **before** go-live (HSTS forces HTTPS on all subdomains).
- [ ] Admin lock: in `public-admin/.htaccess`, enable the office-IP allow
      list or the password prompt (bottom of the file), then rebuild.
- [ ] Database: user with rights on this one database only; strong password;
      **Remote MySQL off** (or only your office IP while migrating).
- [ ] Daily backups on (Hostinger), and do one test restore.
- [ ] Hostinger malware scanner on; check its report weekly.

**Recommended: Cloudflare (free plan) in front of the domain**
- Hides the server IP, absorbs DDoS, and blocks bad bots.
- Turn on: Managed WAF rules, Bot Fight Mode, "Always Use HTTPS".
- Add a rate-limiting rule for `/api/auth/login` as a second layer.

---

## 3. Running it safely

- **Updates:** run `npm audit` in both repos monthly; apply fixes and redeploy.
- **Logs:** CERT-In directions require logs of ICT systems to be kept for a
  rolling 180 days. Keep Hostinger access logs + Node app logs (export them
  monthly if the panel keeps less).
- **Incidents:** CERT-In requires reporting cyber incidents (data breach,
  attacks on e-commerce applications, etc.) **within 6 hours** of noticing
  them — see cert-in.org.in for the reporting form. If something looks
  wrong: change the hosting/DB/JWT/Razorpay secrets, put Cloudflare in
  "Under Attack" mode, restore from a clean backup, then report.
- **Staff:** remove admin rights from anyone who leaves (takes effect
  immediately); never share admin logins over WhatsApp/email.

---

## 4. Known gaps / next steps

| Gap | Risk | Suggested fix |
|-----|------|---------------|
| No 2-step login for the **admin panel** | A phished admin password = full control | Add TOTP (Google Authenticator) for admin accounts |
| Login session kept in browser storage | Readable by any script that slips past the CSP | Move to an httpOnly cookie |
| Forgot-password emails not built | Customers can't reset passwords themselves in production | Add an email service (e.g. Hostinger SMTP / Amazon SES) |
| Front-end advisories: Vite/esbuild (dev-only), React Router v6 (client-side ReDoS/open-redirect in features this site doesn't use) | Low | Upgrade to Vite 6+/React Router 7 in a planned release |
| Delivery area (Guwahati) not enforced by the API | Business, not security | Validate PIN codes server-side |
| No alerting on repeated failed admin logins | Slow to notice attacks | Log + email alert on admin login failures |


## Added: admin two-step login, enquiries, session expiry

- Admin → **Security**: turn on two-step login (authenticator app) for every admin account before launch.
- Admin login asks for the 6-digit code after the password; "Forgot password?" works on the admin site (email link goes to icadmin.icelectricalsguwahati.com/reset-password).
- If the server rejects a saved session (expired, revoked by a password change, account disabled), the site logs the user out and sends them to login.
- "Get in touch" forms (home + /contact) save to Admin → **Enquiries**, with a hidden anti-bot field.

## Security pass, 17 Dec 2026

- **Cross-site scripting**: no raw HTML anywhere in the app; script payloads planted in product names, descriptions, specs, reviews, customer names and enquiries render as plain text on 10 store and admin pages and in the pre-rendered SEO pages (structured data escapes `<`).
- **Dependencies**: React Router 6 → 7.18.8 (open-redirect and ReDoS fixes; it ships to every visitor); Vite 5 → 8.4.4 (dev-server path traversal, developer machines only). `npm audit`: 0 vulnerabilities. Store and admin builds still contain only their own code (admin code and demo data are not shipped with the store).
- **Server scripts blocked**: both `.htaccess` files refuse `.php`, `.phtml`, `.phar`, `.cgi`, `.sh`, `.py`, `.asp(x)`, `.jsp`, `.exe` and backup/dump/archive files (`.sql`, `.bak`, `.zip`, `.log`, `.env` …). A web shell dropped into the site folder is refused, not run. Verified on Apache 2.4.
- **Bug fixed**: the Terms/Privacy/Delivery pages crashed React when leaving them in current Chrome (`scrollTo()` now returns a Promise and was returned from an effect).
- **Still hotlinked** (third-party hosts serve some banners): anuragtraders.com and tan-bee-464506.hostingersite.com. Images can't run code (CSP allows scripts only from this site and Razorpay), but if those sites change or go down, the banners change or break. Copy them into the project before launch.
