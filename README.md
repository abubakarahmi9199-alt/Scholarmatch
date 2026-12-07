# ScholarMatch — Scholarship Finder & Deadline Tracker

ScholarMatch is a full-stack, multi-user SaaS web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Prisma ORM**. It solves a common student problem: missed scholarships due to scattered listings, unclear eligibility requirements, and forgotten deadlines.

Students create an eligibility profile (degree, GPA, city, and household income bracket), receive transparent match scores with any unmet conditions clearly listed, track applications across stages, view deadlines on an interactive calendar, and receive automated 7, 3, and 1-day email reminders.

---

## Screenshots

> Add screenshots of your local deployment here before publishing.

| Landing Page | Student Dashboard |
| --- | --- |
| `![Landing Page](./docs/screenshots/landing.png)` | `![Student Dashboard](./docs/screenshots/dashboard.png)` |

| Eligibility Matcher | Deadline Calendar |
| --- | --- |
| `![Eligibility Matcher](./docs/screenshots/matches.png)` | `![Deadline Calendar](./docs/screenshots/calendar.png)` |

---

## Features

1. **Authentication & Route Protection**: Email + password signup/login with `bcryptjs` password hashing, `HS256` JWT stored in `httpOnly` cookies (`jose`), Zod validation, and Next.js `proxy.ts` route protection.
2. **Student Eligibility Profile**: Configure target degree level, cumulative GPA, city, household income bracket, and optional field of study.
3. **Unit-Tested Matching Engine** (`src/lib/matching.ts`): Checks minimum GPA, eligible degrees, city/nationwide availability, and maximum income ceiling. Returns `Eligible` / `Not Eligible`, a match percentage score, and an explicit list of unmet conditions.
4. **Search & Multi-Facet Filters**: Filter scholarships by keyword, city, degree, minimum award amount, deadline date, and eligibility status.
5. **Application Tracker**: Save scholarships and manage progress across `Not Started`, `In Progress`, `Applied`, `Selected`, and `Rejected` with private notes.
6. **Automated Deadline Reminders**: Daily `node-cron` job (`src/lib/cron.ts` + `src/instrumentation.ts`) and on-demand trigger check saved active scholarships for **7, 3, and 1 day** deadlines. Uses **Nodemailer** when `SMTP_HOST` is configured, or logs cleanly to the console when unconfigured. Enforces duplicate prevention via `ReminderLog` (`@@unique([userId, scholarshipId, daysBefore])`).
7. **Dashboard & Calendar**: Displays matched, saved, applied, and upcoming deadline statistics alongside an interactive monthly calendar.
8. **Free vs Pro Plans (Server-Enforced)**:
   - **Free**: Up to 5 visible matches and 1 automated deadline reminder.
   - **Pro**: Unlimited matches, saved scholarships, and reminders.
   - Supports **Stripe Checkout (TEST mode)** when `STRIPE_ENABLED="true"`, or runs seamlessly without Stripe keys (`STRIPE_ENABLED="false"`) using a local sandbox plan switch.
9. **Admin Panel** (`/admin`, admin role only): Full CRUD for scholarships, user directory overview, and global reminder job execution.
10. **Responsive UI + Dark Mode**: Clean Tailwind CSS v4 interface with persistent light/dark theme toggle.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 + Lucide Icons
- **Database & ORM**: Prisma ORM with SQLite (local dev) — schema compatible with PostgreSQL for production
- **Auth & Validation**: `bcryptjs`, `jose` (JWT cookies), `zod`
- **Scheduling & Email**: `node-cron`, `nodemailer`
- **Payments**: `stripe` (TEST mode, optional via `STRIPE_ENABLED`)
- **Testing**: `vitest`

---

## Architecture

- **Multi-User Isolation**: Every API route and Server Component verifies the session from `getCurrentUser()` and scopes all Prisma queries (`Profile`, `SavedScholarship`, `ReminderLog`) strictly by `user.id` from the authenticated session—never from URL parameters.
- **Routes**:
  - Public: `/`, `/login`, `/signup`, `/pricing`
  - Protected (Student): `/dashboard`, `/profile`, `/matches`, `/tracker`, `/calendar`
  - Protected (Admin only): `/admin`
- **Folder Structure**:
  ```text
  prisma/
    schema.prisma       # SQLite/PostgreSQL-compatible models
    seed.ts             # 25 [SAMPLE] scholarships + admin + demo user
  src/
    app/                # App Router pages & API route handlers
    components/         # Reusable UI & interactive client components
    lib/
      auth.ts           # JWT cookies & bcrypt helpers
      constants.ts      # Degrees, income brackets, tracker statuses, plan limits
      cron.ts           # node-cron daily scheduler
      matching.ts       # Pure unit-tested eligibility engine
      prisma.ts         # Prisma client singleton
      reminders.ts      # Pure date-window logic + Nodemailer/console delivery
      stripe.ts         # Optional Stripe Test Mode client
      validation.ts     # Zod request/form schemas
    instrumentation.ts  # Registers daily cron on Node server startup
    proxy.ts            # Next.js 16 request proxy for route guards
  ```

---

## Local Setup (VS Code)

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*

3. **Push Prisma schema to SQLite**:
   ```bash
   npm run db:push
   ```

4. **Seed the database** (creates 25 `[SAMPLE]` scholarships + demo accounts):
   ```bash
   npm run db:seed
   ```

5. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

6. **Run unit tests**:
   ```bash
   npm test
   ```

---

## Demo Credentials

The seed script creates two ready-to-use accounts (also available as quick-fill buttons on `/login`):

| Role | Email | Password | Plan |
| --- | --- | --- | --- |
| **Demo Student** | `demo@scholarmatch.dev` | `Demo123!` | `FREE` |
| **Admin Coordinator** | `admin@scholarmatch.dev` | `Admin123!` | `PRO` |

> **Note**: All 25 seeded scholarships are prefixed with `[SAMPLE]` and marked `isSample: true` so evaluators can clearly distinguish demo records from real programs.

---

## Deployment Notes (PostgreSQL + Production)

1. **Switch Prisma to PostgreSQL**:
   In `prisma/schema.prisma`, update:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
   Then set `DATABASE_URL` to your PostgreSQL connection string and run `npx prisma db push` (or `npx prisma migrate deploy`).
2. **Set Strong Secrets**: Generate a 32+ character `JWT_SECRET` and set `NEXT_PUBLIC_APP_URL` to your deployed domain.
3. **Configure SMTP (Optional)**: Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` to send real emails instead of console logs.
4. **Configure Stripe Test Mode (Optional)**: Set `STRIPE_ENABLED="true"`, `STRIPE_SECRET_KEY`, `STRIPE_PRO_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`, and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.

---

## Future Scope

- Essay prompt checklists & document attachments per scholarship application
- AI-assisted personal statement feedback and recommendation letter reminders
- CSV/ICS export for deadline calendars
- OAuth social sign-in (Google / GitHub) and multi-currency scholarship support
