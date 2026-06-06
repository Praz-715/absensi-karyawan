# Absensi Karyawan — Employee Attendance System

A production-ready, mobile-first employee attendance web app with **live-camera capture**, **GPS + reverse geocoding**, role-based dashboards, and one-click **Excel / PDF** reporting. Built to deploy directly to **Vercel + Neon PostgreSQL**.

![Stack](https://img.shields.io/badge/Next.js-15-black) ![TS](https://img.shields.io/badge/TypeScript-5-blue) ![Prisma](https://img.shields.io/badge/Prisma-6-2D3748) ![Tailwind](https://img.shields.io/badge/Tailwind-v4-38BDF8)

---

## ✨ Features

### Admin
- Secure login (username + password, bcrypt, JWT sessions)
- Analytics dashboard — KPI cards, 7-day attendance trend (Recharts), user statistics, recent attendance
- **User management** — full CRUD, instant password reset (auto-generated), search + pagination
- **Attendance monitoring** — searchable / filterable / sortable table with photo lightbox & map links
- **Reports** — export to **Excel (.xlsx)** and **PDF (A4)** with Today / Weekly / Monthly / Custom-range filters

### Worker
- Personal dashboard with today's status + quick attendance action
- **Attendance modal** — live device camera (no gallery upload), mandatory GPS, reverse-geocoded address, optional notes, real-time validation
- Personal attendance history with month filter & pagination

### Everywhere
- Premium SaaS UI (glassmorphism, soft shadows, Framer Motion, custom hand-built SVG illustrations)
- Light / dark theme, fully responsive
- Toast notifications, animated empty states

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, Server Actions) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Auth | Auth.js v5 (NextAuth) — Credentials + JWT |
| Database | Neon PostgreSQL + Prisma ORM |
| Forms / Validation | React Hook Form + Zod |
| Charts | Recharts |
| Animation / Icons | Framer Motion · Lucide |
| Exports | SheetJS (xlsx) · jsPDF + autotable |
| File storage | Vercel Blob (data-URL fallback in dev) |

> **Note:** The prompt specified Next.js 15. `create-next-app` now ships Next 16, but Auth.js v5 is best-tested on Next 15, so this project is pinned to **Next 15.5** + **Prisma 6** (the stable, well-documented lines) for production reliability.

---

## 📁 Project Structure

```
src/
├── auth.config.ts            # Edge-safe Auth.js config (callbacks, no Prisma)
├── auth.ts                   # Full Auth.js config (credentials + bcrypt)
├── middleware.ts             # Route protection + role enforcement (edge)
├── app/
│   ├── layout.tsx            # Root layout (theme, fonts, toaster)
│   ├── page.tsx              # Role-based redirect
│   ├── (auth)/login/         # Login page + form
│   ├── (dashboard)/
│   │   ├── admin/            # dashboard · users · attendance · reports
│   │   └── worker/           # dashboard · attendance modal · history
│   ├── actions/              # Server actions (auth, users, attendance)
│   └── api/
│       ├── auth/[...nextauth]/  # Auth.js route handler
│       └── geocode/             # Reverse-geocode proxy (Nominatim)
├── components/
│   ├── ui/                   # shadcn/ui primitives
│   ├── dashboard/            # shell, stat-card, chart, table controls
│   ├── reports/              # filters + export buttons
│   ├── illustrations.tsx     # custom SVG React components
│   └── motion.tsx            # Framer Motion helpers
└── lib/
    ├── prisma.ts  validations.ts  session.ts  queries.ts
    ├── blob.ts    rate-limit.ts   format.ts   date-range.ts
prisma/
├── schema.prisma   migrations/   seed.ts
```

---

## 🚀 Local Development

### 1. Install
```bash
npm install
```

### 2. Configure environment
Copy `.env.example` to `.env` and fill in the values:
```bash
cp .env.example .env
```
- `DATABASE_URL` — your Neon connection string (`?sslmode=require`)
- `AUTH_SECRET` — generate with `npx auth secret` or `openssl rand -base64 32`
- `AUTH_TRUST_HOST="true"`
- `BLOB_READ_WRITE_TOKEN` — optional locally (falls back to data URLs)

### 3. Database — migrate + seed
```bash
npm run db:deploy   # apply migrations
npm run db:seed     # create admin + 10 workers + sample data
```

### 4. Run
```bash
npm run dev
```
Open **http://localhost:3000**.

> ⚠️ The camera & GPS require a **secure context**. `localhost` is treated as secure, so it works in dev. In production you **must** serve over HTTPS (Vercel does this automatically).

### Demo accounts
| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `Admin123!` |
| Worker | `budi` (and 9 others) | `Worker123!` |

---

## 📜 NPM Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | `prisma generate` + production build |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Create + apply a dev migration |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run db:seed` | Seed admin + sample data |
| `npm run db:studio` | Open Prisma Studio |

---

## ☁️ Deployment — Vercel + Neon

### 1. Create the database (Neon)
1. Create a project at [neon.tech](https://neon.tech).
2. Copy the **pooled** connection string (recommended for serverless).

### 2. Create a Blob store (Vercel)
1. Vercel dashboard → **Storage → Create → Blob**.
2. Copy the `BLOB_READ_WRITE_TOKEN`.

### 3. Push to Git & import to Vercel
```bash
git init && git add . && git commit -m "Initial commit"
# push to GitHub, then "Import Project" on Vercel
```

### 4. Set environment variables in Vercel
| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon pooled connection string |
| `AUTH_SECRET` | strong random secret |
| `AUTH_TRUST_HOST` | `true` |
| `BLOB_READ_WRITE_TOKEN` | from the Blob store |
| `NEXT_PUBLIC_APP_NAME` | e.g. `Absensi Karyawan` |
| `NEXT_PUBLIC_COMPANY_NAME` | your company name |

> `AUTH_URL` is **not** required — with `AUTH_TRUST_HOST=true` the host is auto-detected.

### 5. Apply migrations against production
From your machine (with the production `DATABASE_URL` exported), or via a one-off:
```bash
npm run db:deploy
npm run db:seed     # optional — seeds the admin account
```

### 6. Deploy
Vercel runs `npm run build` (which runs `prisma generate`) automatically. Done. 🎉

---

## 🔐 Security

- **Password hashing** — bcrypt (cost 12)
- **Route protection** — edge middleware + server-side `requireAdmin` / `requireWorker` guards
- **Role-based access control** — enforced in middleware *and* every server action
- **Input validation** — Zod schemas on every action and API route
- **SQL injection** — eliminated via Prisma parameterized queries
- **XSS** — React auto-escaping; no `dangerouslySetInnerHTML`
- **CSRF** — Auth.js CSRF tokens; Server Actions are same-origin POST with built-in origin checks
- **Rate limiting** — login (5/min), geocode (20/min), attendance (10/5min)
- **Secure headers** — HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy (`camera`/`geolocation` restricted to same origin)

---

## 🗃️ Data Model

```prisma
User        { id, fullName, username (unique), passwordHash, role (ADMIN|WORKER), createdAt, updatedAt }
Attendance  { id, userId →User, photoUrl, latitude, longitude, address?, notes?, attendanceTime, createdAt }
```

---

## 📝 Notes
- The reverse geocoder uses the free **OpenStreetMap Nominatim** service. For high traffic, swap in a commercial geocoder (Google/Mapbox) in `src/app/api/geocode/route.ts`.
- The in-memory rate limiter (`src/lib/rate-limit.ts`) is fine for a single instance; for multi-region serverless at scale, swap in Upstash Redis behind the same `rateLimit()` signature.
- A harmless build-time warning from `jose` about `DecompressionStream` in the Edge runtime is expected with Auth.js v5 and does not affect functionality.
