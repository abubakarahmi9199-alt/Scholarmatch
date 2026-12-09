# MeritPulse — Multi-Tenant Scholarship Finder & Deadline Tracker

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![BullMQ](https://img.shields.io/badge/BullMQ-Redis_Queue-DC382C)](https://docs.bullmq.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

> **MeritPulse** is a responsive, multi-tenant SaaS web application for discovering scholarships, explaining eligibility matches and missing gaps, tracking deadlines, syncing external partner catalogs without duplicates, and automating 7 / 3 / 1-day reminders.

---

## Core Modules & Architecture

1. **Authentication, Security & Multi-Tenant Workspace Isolation**
   - Sign Up (`Student` or `Sponsor / Organization`), Login, and **6-digit OTP + Link Email Verification** (`/verify-email`).
   - Dual **JWT Access (15m) + Refresh (7d) Tokens** (`jose`) with hashed `RefreshToken` persistence and rotation (`/api/auth/refresh`), plus `bcryptjs` password hashing and sliding-window IP rate limiting.
   - **Role-Based Access Control (`STUDENT`, `SPONSOR`, `ADMIN`)** and row-level **`organizationId` tenant isolation** so Sponsor workspaces and private tenant scholarships never leak across organizations.

2. **Student Profile & Deterministic Eligibility Engine** (`src/lib/matching.ts`)
   - Normalized profile schema (`degree_level`, `gpa`, `city`, `income_bracket`, `field_of_study`) validated with **Zod v4**.
   - Deterministic **`AND` / `OR` Rule Engine** evaluating flat criteria and composite JSON rule groups.
   - Transparent **"Why You Matched"** badges and **"What Is Missing"** numeric gap breakdowns (e.g., `gap: -0.30 GPA`).

3. **Scholarship Catalog & Deduplicated Ingestion Pipeline** (`src/lib/ingestion.ts`)
   - Multi-facet search & filter (`q`, `city`, `degree`, `field`, `minAmount`, `deadlineBefore`, `eligibleOnly`).
   - Admin & Sponsor CRUD APIs with **Soft Delete (`deleted_at`)**, archive/restore workflow, and indexed catalog queries.
   - Automated **Partner Feed Ingestion** with `(externalSource, externalId)` and SHA-256 `contentHash` deduplication + `IngestionRun` audit history.

4. **Deadline Tracker, Queue & Multi-Channel Reminders** (`src/lib/reminders.ts`, `src/lib/queue.ts`, `src/lib/notifications.ts`)
   - Relational join table `user_scholarships` (`UserScholarship`) tracking `Saved`, `In Progress`, `Applied`, `Submitted`, `Selected`, and `Rejected`.
   - **Redis + BullMQ** background queue (`REDIS_URL` optional) with deterministic `node-cron` + in-process fallback for local/serverless runs.
   - Multi-channel dispatcher supporting **Resend**, **Nodemailer SMTP**, **Server Console preview**, and persistent **In-App Notifications** (live bell dropdown in header) for `7`, `3`, and `1`-day reminder windows.

5. **SaaS Billing, Quota Middleware & Analytics** (`src/lib/quota.ts`, `src/lib/analytics.ts`)
   - Server-enforced Free vs. Pro quotas (`checkQuota()`).
   - **Stripe Checkout & Signature-Verified Webhooks** (`/api/stripe/webhook`) plus HMAC-SHA256 local webhook verification (`/api/billing/webhook-simulate`) and Sandbox switcher (`/api/billing/demo-switch`).
   - Built-in **Analytics & Conversion Funnel** in `/admin` tracking signups, verifications, saves, submissions, reminders, and Pro upgrades.

---

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Copy environment configuration**:
   ```bash
   cp .env.example .env
   ```
   *(PowerShell: `Copy-Item .env.example .env`)*

3. **Create local SQLite database & generate Prisma Client**:
   ```bash
   npm run db:push
   npm run db:generate
   ```

4. **Seed workspaces, sample scholarships & demo accounts**:
   ```bash
   npm run db:seed
   ```
   *(Idempotent and production-safe; use `npm run db:seed:reset` locally to reset.)*

5. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

6. **Run lint, unit tests & production build**:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

---

## Demo Credentials

The seed script provisions 3 multi-tenant workspaces and 3 verified demo accounts (also available as quick-fill buttons on `/login`):

| Role | Email | Password | Workspace | Plan |
| --- | --- | --- | --- | --- |
| **Student** | `student@meritpulse.dev` | `Demo123!` | MeritPulse Global Scholars | `FREE` |
| **Sponsor** | `sponsor@meritpulse.dev` | `Sponsor123!` | Horizon Tech Foundation | `PRO` |
| **Admin** | `admin@meritpulse.dev` | `Admin123!` | MeritPulse Global Scholars (All Tenants) | `PRO` |

> All 25 seeded scholarships are tagged `[SAMPLE]` (`isSample: true`) and partner sync items are tagged `[PARTNER SYNC]`.

---

## Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for deploying **MeritPulse** to **Vercel + Neon PostgreSQL**, configuring `DATABASE_URL`, `JWT_SECRET`, `REDIS_URL`, `RESEND_API_KEY`, `STRIPE_*`, and securing `/api/cron/reminders` with `CRON_SECRET`.

---

## License

Licensed under the [MIT License](./LICENSE).
