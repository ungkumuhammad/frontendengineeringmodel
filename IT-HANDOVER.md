# IT Handover — Front End Engineering Tool Dashboard

Audience: the company IT / platform team who will host this dashboard in the
company environment instead of Vercel + Supabase.

This document tells you (1) what the system is, (2) everything it depends on,
(3) the gaps / decisions you need to make, and (4) how to deploy it on your own
infrastructure. The UI/UX must be preserved; the hosting, database and login
provider can change.

---

## 1. What you are being given

| Item | Where | Notes |
| --- | --- | --- |
| Web app (Next.js 14, React 18, TypeScript, Tailwind) | `Dashboard/` | Node **22**. Server-rendered; needs a Node server (not a static site). |
| 7 engineering calculators | `Dashboard/public/modules/*.html` | Self-contained static HTML + inline JS. Served inside the app shell via `<ModuleFrame>`. |
| Module registry | `Dashboard/lib/modules.ts` | Slug, title, description, file path for each calculator. |
| Database definition | `Dashboard/supabase/migrations/0001…0004_*.sql` | Postgres schema, RLS policies, triggers. |
| Brand / UI standard | `brand/README.md`, `brand/gentari-brand-guideline.html/.png`, `Dashboard/public/branding/` | Gentari Purple `#60269E`, Cyan `#00C8E8`. Light + dark theme. |
| Calculation documentation | `Dashboard/docs/` | Storage economics, cracker model, LCOE notes — to validate numbers. |
| Container build | `Dashboard/Dockerfile`, `.dockerignore` | Added for on-prem hosting. See §5. |

**Important:** the HTML calculators are only part of the product. The login,
roles, admin screens, audit logs and module visibility live in the Next.js app
and the database. Handing over only the HTML files would lose all of that.

### Screens (routes)

| Route | Who | Purpose |
| --- | --- | --- |
| `/login` | public | Email + password sign-in |
| `/dashboard`, `/modules`, `/modules/[slug]` | signed-in users | Home, module list, embedded calculators |
| `/settings` | signed-in users | Own profile / password |
| `/admin` | admins | Admin home, recent logins |
| `/admin/users` | admins | Create, edit, disable, delete users, reset passwords |
| `/admin/logins` | admins | Login audit (time, IP, user agent, logout time) |
| `/admin/audit` | admins | Activity audit trail |
| `/admin/modules` | admins | Show/hide a module for all users |
| `/unauthorized` | — | Shown to disabled users / non-admins on admin pages |

---

## 2. Dependencies on Supabase (what you must replace or self-host)

The app uses Supabase for **three** things. This is the core of the porting effort.

### 2.1 Authentication (Supabase Auth)
- Email + password sign-in: `Dashboard/app/login/actions.ts` (`signInWithPassword`).
- Session kept in cookies via `@supabase/ssr` (`Dashboard/lib/supabase/server.ts`, `client.ts`).
- Page guards: `requireUser()` / `requireAdmin()` in `Dashboard/lib/auth.ts`.
- There is **no public sign-up**; admins create accounts.
- **Idle timeout:** after 5 hours without activity the browser signs the user
  out and redirects to `/login?reason=idle` (`components/layout/idle-logout.tsx`,
  `idleLogout` action). This is client-side; the server session lifetime is set
  by the auth provider.

### 2.2 Database (Postgres + Row Level Security)
Tables (all in `public`), see `Dashboard/supabase/migrations/`:

| Table | Purpose | Key columns |
| --- | --- | --- |
| `profiles` | One row per user | `id` (= auth user id), `email`, `name`, `role` (`admin`/`user`), `disabled`, timestamps |
| `login_logs` | Login audit | `user_id`, `email`, `ip_address`, `user_agent`, `login_time`, `logout_time`, `session_id` |
| `activity_logs` | Activity audit | `timestamp`, `user_id`, `user_email`, `action`, `target`, `metadata` (jsonb) |
| `module_settings` | Admin show/hide per module | `slug` (PK), `hidden`, `updated_by` |

Also: enum `user_role`; functions `is_admin()`, `set_updated_at()`,
`handle_new_user()`; trigger `on_auth_user_created` on `auth.users` that creates
the `profiles` row.

**Dependency to note:** the schema references Supabase's `auth.users` table and
the `auth.uid()` function. A plain Postgres has neither. See options in §3.

### 2.3 Admin operations (service-role key)
`SUPABASE_SERVICE_ROLE_KEY` is used server-side only
(`Dashboard/lib/supabase/admin.ts`) to: create/delete/ban users, reset
passwords, write `login_logs` / `activity_logs`, and change `module_settings`
and roles (bypassing RLS). Any replacement needs an equivalent privileged path.

### Environment variables
```
NEXT_PUBLIC_SUPABASE_URL        # base URL of the Supabase-compatible API
NEXT_PUBLIC_SUPABASE_ANON_KEY   # public key; inlined at BUILD time
SUPABASE_SERVICE_ROLE_KEY       # SERVER ONLY, secret, read at runtime
```

---

## 3. Gaps and decisions for IT

Please answer these first; they decide the amount of work.

| # | Question / gap | Why it matters |
| --- | --- | --- |
| 1 | **Which platform?** (Azure / AWS / GCP / on-prem VM / Kubernetes). | Determines how §5 is applied. The app needs a Node 22 runtime or a container, plus Postgres. |
| 2 | **Login: company SSO (Azure AD / Entra, Okta, ADFS) or app-managed passwords?** | Today login is email+password only. SSO means replacing `app/login/actions.ts`, `lib/auth.ts` and the user-management actions. **Biggest code change.** Recommend SSO if company policy requires it; roles can still come from the `profiles` table or from AD groups. |
| 3 | **Can you self-host Supabase?** (open source, Docker/Helm). | **Option A – lowest effort:** self-host Supabase; only change the three env vars. No code changes. |
| 4 | **Or use plain Postgres + another auth system?** | **Option B – more effort:** you must (a) recreate users/auth, (b) replace `auth.users`/`auth.uid()` references in the migrations, (c) replace all `supabase.from(...)`/`supabase.auth.*` calls in `Dashboard/app`, `lib`, `services`, `components` with your data/auth layer, (d) re-implement RLS rules in the app or with Postgres policies. UI stays unchanged. |
| 5 | **Reverse proxy / TLS / client IP.** | Login IP is read from `x-forwarded-for` / `x-real-ip` (`lib/utils.ts`). Your proxy must set these or the IP column will be wrong/empty. HTTPS is required for secure cookies. |
| 6 | **Internet access from users' browsers.** | Some calculators load from public CDNs: Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) and `cdnjs.cloudflare.com` (SheetJS in `hydrogen-blend-calculator.html`; ExcelJS in `nh3-storage-design.html` — **Excel export will not work without it**). If the network blocks these, download the libraries and host them under `public/` and edit the `<script>`/`<link>` tags. |
| 7 | **Email.** | The app sends no email itself. If Option A (Supabase) is used, configure SMTP in Supabase for password-reset mails; otherwise admins reset passwords from `/admin/users`. |
| 8 | **First admin account.** | `migrations/0002_seed_admin.sql` contains a placeholder (`admin@example.com`) — **change it to a real admin email** before running. Create the auth user first, then run the promotion statement. |
| 9 | **Secrets management.** | `SUPABASE_SERVICE_ROLE_KEY` is highly privileged. Store in your vault / secret manager, never in git or in the image. |
| 10 | **Data retention & PDPA.** | `login_logs` and `activity_logs` hold emails, IPs and user agents and grow without limit. Decide a retention period and a purge job. |
| 11 | **Backups & HA.** | Database holds only users + audit logs (calculators are stateless and store nothing). Define backup frequency and RPO accordingly. |
| 12 | **Security review items.** | App-level checks: RLS on all tables; admin pages guarded server-side; no public sign-up; service key server-only. Not yet done: penetration test, dependency audit (`npm audit`), rate limiting / lockout on `/login` (relies on the auth provider), security headers/CSP. |
| 13 | **Known limitations.** | The 5-hour idle logout is browser-side; closing the tab leaves the server session valid until its own expiry. Audit log records idle logout as a normal `logout`. No automated test suite exists. Edge `middleware.ts` was intentionally removed (see `Dashboard/docs/deployment-learnings.md`); route protection is done in server layouts. |

---

## 4. How the app is built and run

```bash
cd Dashboard
npm ci
npm run build      # needs NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY at build time
npm run start      # serves on port 3000 (or use the standalone server, §5)
```

`next.config.mjs` sets `output: "standalone"`, producing a self-contained
`.next/standalone/server.js` that runs with `node server.js`.

`NEXT_PUBLIC_*` variables are baked into the browser bundle at **build** time:
changing them requires a rebuild. `SUPABASE_SERVICE_ROLE_KEY` is read at
**runtime**.

---

## 5. Deploying in the company environment

### Step 0 — Prerequisites
- Node 22 (or Docker), network path from the app to the database/auth service.
- A Postgres-based backend per §3 (Option A recommended).

### Step 1 — Stand up the backend (Option A: self-hosted Supabase)
1. Deploy Supabase per its self-hosting guide (Docker Compose or Helm).
2. Note the API URL, the anon key and the service-role key.
3. Apply the migrations **in order** (SQL editor, `psql`, or `supabase db push`):
   `0001_init.sql` → `0003_harden_functions.sql` → `0004_module_settings.sql`
   (run `0002_seed_admin.sql` after creating the first admin user — step 4).
4. In Supabase Auth settings: disable public sign-ups; set the site URL to the
   dashboard's public URL; set the JWT/session lifetime per company policy;
   configure SMTP if you want reset emails.

For **Option B** (plain Postgres + other auth), do the porting work in §3 row 4
first, then continue from Step 2.

### Step 2 — Build the image
```bash
cd Dashboard
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL="https://<your-supabase-api>" \
  --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY="<anon key>" \
  -t engineering-dashboard:1.0 .
```
(The Dockerfile has not been run against a Docker daemon by the authors; the
`npm run build` it wraps was verified. Please report any issue.)

### Step 3 — Run
```bash
docker run -d --name engineering-dashboard -p 3000:3000 \
  -e SUPABASE_SERVICE_ROLE_KEY="<service role key>" \
  -e NEXT_PUBLIC_SUPABASE_URL="https://<your-supabase-api>" \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY="<anon key>" \
  engineering-dashboard:1.0
```
Without Docker: `npm ci && npm run build && npm run start` under a process
manager (systemd, PM2, IIS/iisnode, etc.).

### Step 4 — Create the first admin
1. In the auth service create a user with the admin's email (auto-confirmed).
2. Edit the email in `0002_seed_admin.sql`, then run it. Verify:
   `select email, role from public.profiles;`
3. Sign in at `/login`, go to `/admin/users` and create other users.

### Step 5 — Front the app
- Put it behind your reverse proxy / load balancer with HTTPS.
- Forward `X-Forwarded-For`, `X-Forwarded-Proto`, `Host`.
- Set the public URL in the auth service (redirect/site URL).

### Step 6 — Verify (smoke test)
- `/login` renders with the Gentari logo and purple/cyan styling; dark mode toggles.
- Admin can sign in, create a user, see it in `/admin/users`.
- A normal user sees `/dashboard` and modules but gets `/unauthorized` on `/admin`.
- Open each of the 7 modules; run a calculation; test the Excel export (needs
  the CDN libraries from §3 row 6).
- `/admin/logins` shows the login with the correct IP.
- Hide a module in `/admin/modules`; confirm it disappears for a normal user.
- Idle logout: set `IDLE_TIMEOUT_MS` in `components/layout/idle-logout.tsx` to a
  short value in a test build, confirm redirect to `/login?reason=idle`.

### Rollback
Keep the previous image tag; redeploy it. Database migrations here are
additive; take a backup before applying any new migration.

---

## 6. Acceptance checklist for "same UI/UX"

- [ ] Colours and logos follow `brand/README.md` (logo lockup only on light backgrounds).
- [ ] Sidebar, topbar, light/dark theme, toast messages behave as in the reference.
- [ ] All 7 modules present, calculating and exporting as in the reference.
- [ ] Admin screens: users, logins, audit, modules.
- [ ] 5-hour idle sign-out with the "signed out after 5 hours of inactivity" notice.

## 7. Contacts and reference material
- Further engineering background: `Dashboard/README.md`,
  `Dashboard/docs/deployment-learnings.md`, `Dashboard/docs/storage-economics.md`.
- Reference deployment (Vercel + Supabase) is available for visual comparison —
  ask the dashboard owner for access.
