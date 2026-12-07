# ScholarMatch — Scholarship Finder & Deadline Tracker

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**Live Demo:** `https://your-scholarmatch-deployment.vercel.app` *(replace with your Vercel deployment URL)*

> **ScholarMatch** helps students stop missing scholarships due to scattered listings, hidden eligibility rules, and forgotten deadlines. Students build one profile, immediately see which programs they qualify for (and *why* if they don't), track applications end-to-end, and receive automated 7, 3, and 1-day deadline reminders.

---

## Screenshots

> Capture screenshots of your running app and place them under `docs/screenshots/`.

| Landing Page | Eligibility Matcher |
| --- | --- |
| ![Landing Page](./docs/screenshots/landing.png) | ![Eligibility Matcher](./docs/screenshots/matches.png) |

| Student Dashboard | Application Tracker |
| --- | --- |
| ![Student Dashboard](./docs/screenshots/dashboard.png) | ![Application Tracker](./docs/screenshots/tracker.png) |

---

## Features

- **Rule-Based Eligibility Engine** (`src/lib/matching.ts`): Evaluates minimum GPA, eligible degree levels, city/nationwide residency, and household income limits. Returns `Eligible` / `Not Eligible`, a match percentage score, and an explicit list of unmet conditions.
- **Search & Multi-Facet Filtering**: Filter scholarships by keyword, city, degree level, minimum award amount, deadline date, and eligibility status.
- **Application Status Tracker**: Save scholarships and move them through `Not Started`, `In Progress`, `Applied`, `Selected`, and `Rejected` with private notes.
- **Automated 7, 3 & 1 Day Reminders** (`src/lib/reminders.ts`):
  - Local dev uses `node-cron` (`src/lib/cron.ts`) + Nodemailer (logs formatted email previews to console if `SMTP_HOST` is omitted).
  - Production serverless uses a secret-protected **Vercel Cron** endpoint (`/api/cron/reminders`) configured in `vercel.json`.
  - Enforces duplicate prevention via `ReminderLog` (`@@unique([userId, scholarshipId, daysBefore])`).
- **Interactive Deadline Calendar**: Monthly grid highlighting saved and eligible deadlines with quick day inspection.
- **Server-Enforced Free vs Pro Plans**:
  - **Free**: Up to 5 visible matches, 5 saved scholarships, and 1 automated reminder.
  - **Pro**: Unlimited matches, saved scholarships, and reminders.
  - Supports **Stripe Checkout (TEST mode)** when `STRIPE_ENABLED="true"` or a local sandbox plan switch when Stripe keys are omitted.
- **Security & Multi-User Isolation**:
  - `bcryptjs` password hashing and `HS256` JWT stored in `httpOnly` cookies (`jose`).
  - Sliding-window rate limiting on `/api/auth/login` and `/api/auth/signup`.
  - Every API query scopes data strictly by `user.id` from the verified session.
  - Dedicated `/admin` console (admin role only) for scholarship CRUD, user directory, and manual global reminder runs.
- **Responsive UI + Dark Mode**: Mobile-friendly layout with persistent light/dark theme switching.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| **Styling** | Tailwind CSS v4, Lucide Icons |
| **Database & ORM** | Prisma ORM 6 — SQLite (`prisma/schema.prisma`) for local dev, PostgreSQL (`prisma/schema.postgresql.prisma`) for production |
| **Auth & Security** | `bcryptjs`, `jose` JWT cookies, Zod v4 validation, sliding-window rate limiter |
| **Scheduling & Email** | `node-cron` (local), Vercel Cron (`/api/cron/reminders`), Nodemailer |
| **Payments** | Stripe (TEST mode, optional via `STRIPE_ENABLED`) |
| **Testing** | Vitest |

---

## Architecture

```mermaid
flowchart TD
    U[Student / Admin Browser] --> P[Next.js Proxy Guard<br/>src/proxy.ts]
    P --> Pages[App Router Pages & Server Components]
    P --> API[Route Handlers /api/*]
    Pages --> Auth[Session Auth<br/>JWT Cookie + Prisma User]
    API --> Auth
    API --> RateLimit[Rate Limiter<br/>Login & Signup]
    API --> Match[Matching Engine<br/>src/lib/matching.ts]
    API --> DB[(SQLite Local / Neon PostgreSQL)]
    Cron[Vercel Cron / node-cron] --> Rem[Reminder Engine<br/>src/lib/reminders.ts]
    Rem --> DB
    Rem --> Mail[Nodemailer SMTP or Console Log]
    API --> Stripe[Stripe Test Mode Optional]
```

### Folder Structure

```text
prisma/
  schema.prisma              # Local SQLite Prisma schema
  schema.postgresql.prisma   # Production PostgreSQL Prisma schema
  seed.ts                    # Idempotent, production-safe sample seed script
scripts/
  prisma-generate.mjs        # Auto-selects SQLite vs PostgreSQL schema from DATABASE_URL
src/
  app/
    api/                     # Auth, profile, matches, tracker, reminders, cron, billing, admin
    admin/                   # Admin-only catalog & user console
    calendar/                # Monthly deadline calendar
    dashboard/               # Student stats & upcoming deadlines
    login/ & signup/         # Auth screens with validation & quick demo fill
    matches/                 # Search, filters & eligibility breakdown
    pricing/                 # Free vs Pro plan comparison & checkout
    profile/                 # Student academic & income profile form
    tracker/                 # Saved applications & status manager
  components/                # Reusable navbar, footer, calendar, boards, theme toggle
  lib/
    __tests__/               # Vitest unit tests (matching, reminders, rate limiter)
    auth.ts                  # bcrypt + jose JWT session helpers
    constants.ts             # Degrees, income brackets, tracker statuses, plan limits
    cron.ts                  # Local node-cron scheduler (disabled on Vercel)
    matching.ts              # Pure eligibility scoring engine
    prisma.ts                # Prisma Client singleton
    rate-limit.ts            # Sliding-window IP rate limiter
    reminders.ts             # 7/3/1-day reminder logic & Nodemailer/console delivery
    stripe.ts                # Optional Stripe Test Mode client
    validation.ts            # Zod schemas
  instrumentation.ts         # Registers local cron on Node startup
  proxy.ts                   # Next.js 16 route guard & invalid-cookie cleanup
```

---

## Local Setup (VS Code)

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Copy environment configuration**:
   ```bash
   cp .env.example .env
   ```
   *(PowerShell: `Copy-Item .env.example .env`)*

3. **Create local SQLite database**:
   ```bash
   npm run db:push
   ```

4. **Seed sample scholarships & demo accounts**:
   ```bash
   npm run db:seed
   ```
   *(Non-destructive and idempotent; use `npm run db:seed:reset` locally if you ever want a clean reset.)*

5. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

6. **Run checks & unit tests**:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

---

## Demo Credentials

The seed script creates two ready-to-use accounts (also available as one-click fill buttons on `/login`):

| Role | Email | Password | Plan |
| --- | --- | --- | --- |
| **Demo Student** | `demo@scholarmatch.dev` | `Demo123!` | `FREE` |
| **Admin Coordinator** | `admin@scholarmatch.dev` | `Admin123!` | `PRO` |

> All 25 seeded scholarships are clearly prefixed with `[SAMPLE]` and marked `isSample: true`.

---

## Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for full step-by-step instructions for deploying to **Vercel + Neon PostgreSQL**, configuring required environment variables, switching Prisma providers via `DATABASE_URL`, and securing the `/api/cron/reminders` endpoint with `CRON_SECRET`.

---

## Future Scope

- **WhatsApp Deadline Reminders**: Opt-in WhatsApp alerts via Twilio / Meta Cloud API alongside email notifications.
- **Urdu & Multilingual Support**: Localized UI (`en` / `ur` with RTL support) for broader regional accessibility.
- **AI Scholarship Assistant Chatbot**: Guided essay brainstorming and conversational eligibility Q&A.
- **Automated Scholarship Scraping**: Scheduled ingestion pipelines with admin moderation queue for newly discovered grants.
- **Docker Compose Setup**: One-command local container stack with PostgreSQL and MailHog for end-to-end SMTP testing.

---

## Contributing & License

Contributions are welcome—see [CONTRIBUTING.md](./CONTRIBUTING.md). Licensed under the [MIT License](./LICENSE).
