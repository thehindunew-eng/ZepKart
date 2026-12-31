# Ship & Launch ZepKart (public production)

ZepKart is a Next.js 16 + React 19 + Drizzle/Postgres app. Media (ad videos/images) lives in Postgres
(`media_files`), so you don't need S3 or object storage. Follow these steps in order.

## 1. Create a production Postgres database
Use Neon, Supabase, Vercel Postgres, Railway, or any Postgres 14+ server. Copy its **pooled/SSL**
connection string. It will look like `postgresql://user:pass@host/db?sslmode=require`.

## 2. Generate secrets
```bash
openssl rand -hex 32   # JWT_SECRET
openssl rand -hex 32   # ADMIN_ACCESS_PASSWORD
openssl rand -hex 32   # SEED_TOKEN (only if you plan to seed)
```

## 3. Set environment variables on your host
In Vercel: **Project → Settings → Environment Variables** (Production, Preview, Development).

| Name | Required in prod | What it does |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres SSL connection string |
| `JWT_SECRET` | yes | Signs session cookies; the app refuses to run in prod without it |
| `ADMIN_ACCESS_PASSWORD` | yes | Gate for "Signup as admin" on `/auth` |
| `NEXT_PUBLIC_SITE_URL` | recommended | Public origin (no trailing slash), e.g. `https://zepkart.com`; drives sitemap & Open Graph |
| `SEED_TOKEN` | optional | Secret for `POST /api/seed`; remove after seeding |
| `DISABLE_DEMO_SEED` | recommended (`1`) when demos are off | Stops `/auth` from auto-creating demo data on an empty DB |
| `ENABLE_DEMO` / `NEXT_PUBLIC_ENABLE_DEMO` | leave unset unless demos are intended | Set both to `1` to expose public customer/vendor/wholesaler one-click demos. The demo endpoint never grants admin access. |

Never commit `.env.local` or put real secrets in the repo.
Public demo accounts share writable sample data. Use a dedicated demo database rather than a database containing real customer or vendor records. `DISABLE_DEMO_SEED=1` must be unset for first-use demo seeding to work.
If the seeded admin account may have been used before this protection is deployed, rotate `JWT_SECRET` once to invalidate existing sessions (this signs out all users).

## 4. Apply database migrations (once per database, and after each new migration)
```bash
npm ci
DATABASE_URL="<your production connection string>" npm run db:migrate
```
Run this from your laptop or CI before pointing traffic at the new DB. Migrations are in `drizzle/`.

## 5. Deploy
**Vercel (easiest):** Import the GitHub repo → Framework: Next.js → Build command `npm run build` → Deploy.
Then set a custom domain under **Project → Settings → Domains** and update `NEXT_PUBLIC_SITE_URL` to
match, then redeploy.

**Docker (Railway / Render / Fly.io / VPS):** this repo includes a standalone `Dockerfile` and
`.dockerignore`. Build with `docker build -t zepkart .` and run with
`docker run -p 3000:3000 --env-file .env.local zepkart`, passing the prod env vars above.
Point a reverse proxy with TLS at port 3000.

## 6. Optional: seed sample data (private/staging only)
Only do this if you want sample stores/products for a demo, **not** for a real public launch:
```bash
curl -X POST https://<your-domain>/api/seed -H "x-seed-token: <SEED_TOKEN>"
```
Seeding is not idempotent; it returns `{"seeded":false}` if data already exists. Remove `SEED_TOKEN`
afterwards. With `DISABLE_DEMO_SEED=1` and `ENABLE_DEMO` unset, demo accounts cannot be created or
logged into on a public deployment.

## 7. Verify the launch
```bash
curl -fsS https://<your-domain>/api/health     # {"ok":true}
curl -fsS https://<your-domain>/manifest.webmanifest
curl -fsS https://<your-domain>/sitemap.xml
curl -fsS https://<your-domain>/robots.txt
```
Then in a real browser:
- Open `/auth`, create a customer account and sign in; place a test order.
- Check `/stores`, `/contact`, `/privacy`, `/terms`.
- If demos are disabled, confirm the demo buttons are not visible on `/auth`. If enabled, confirm only customer, vendor, and wholesaler demo buttons appear; admin signup remains separately gated by `ADMIN_ACCESS_PASSWORD`.
- Confirm HTTPS/security headers (`curl -I https://<your-domain>/`).
- On mobile: "Add to Home Screen" / "Install app" works (PWA manifest + icons).

## What's already set up for launch
- **Installable PWA:** `public/manifest.webmanifest`, 192/512/apple-touch icons, `public/icon.svg`, metadata & `theme-color` in `src/app/layout.tsx`.
- **SEO:** page metadata, Open Graph/Twitter cards, `src/app/sitemap.ts`, `src/app/robots.ts` (blocks `/admin/`, `/vendor/`, `/wholesaler/`, `/api/`, cart/orders/profile/chats).
- **Legal:** `/privacy` and `/terms` (dated 31 Dec 2026 — review with your own business details before going live).
- **Security:** HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` in `next.config.ts`; admin signup gated by `ADMIN_ACCESS_PASSWORD`; `JWT_SECRET` required in prod; public demo logins are opt-in and limited to customer/vendor/wholesaler.
- **CI:** `.github/workflows/ci.yml` runs lint, typecheck, and build on pushes and PRs.

## Notes
- Uploaded ad videos (max 60 s) and images are stored in Postgres (`media_files`); featured demo clips are served from `public/demo-ads/`.
- `DEPLOY.md`'s `npm run db:migrate` uses `drizzle-orm` migrations — keep `drizzle/` in git.
