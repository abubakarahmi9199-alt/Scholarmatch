# Deploying MeritPulse to Vercel + Neon PostgreSQL

This guide walks through deploying **MeritPulse** to production using **Vercel** (Next.js App Router + Vercel Cron) and **Neon** (serverless PostgreSQL).

---

## 1. Create a Neon PostgreSQL Database

1. Sign in to [Neon](https://neon.tech) and create a new project (e.g., `meritpulse`).
2. Copy the **Connection String** (pooled or direct):
   ```text
   postgresql://<user>:<password>@<host>/<dbname>?sslmode=require
   ```

---

## 2. How SQLite (Local) vs PostgreSQL (Production) Works

MeritPulse keeps local development simple with SQLite (`prisma/schema.prisma`) while shipping a 1:1 PostgreSQL schema (`prisma/schema.postgresql.prisma`).

The build helper [`scripts/prisma-generate.mjs`](./scripts/prisma-generate.mjs) inspects `DATABASE_URL` automatically:
- When `DATABASE_URL` starts with `file:` -> generates Prisma Client using `prisma/schema.prisma` (**SQLite**).
- When `DATABASE_URL` starts with `postgres://` or `postgresql://` -> generates Prisma Client using `prisma/schema.postgresql.prisma` (**PostgreSQL**).

### Push Schema & Seed Neon from Your Machine

```powershell
# PowerShell
$env:DATABASE_URL="postgresql://<user>:<password>@<host>/<dbname>?sslmode=require"
npm run db:generate:pg
npm run db:push:pg

# Safe production seed (adds [SAMPLE] scholarships without wiping existing data)
$env:NODE_ENV="production"
$env:SEED_INCLUDE_DEMO_USERS="true"   # optional
npm run db:seed
```

> **Note:** After running `db:generate:pg` locally, run `npm run db:generate` before resuming local SQLite dev so `@prisma/client` points back to SQLite.

---

## 3. Configure Vercel Project & Environment Variables

1. Import your GitHub repository in [Vercel](https://vercel.com/new).
2. Set the **Build Command** in Vercel Project Settings -> Build & Development Settings to:
   ```bash
   npm run vercel-build
   ```
3. Add these **Environment Variables** in Vercel:

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | **Yes** | Your Neon `postgresql://...?sslmode=require` URL |
| `JWT_SECRET` | **Yes** | Strong random secret (32+ chars) |
| `JWT_REFRESH_SECRET` | **Yes** | Strong random secret (32+ chars) |
| `NEXT_PUBLIC_APP_URL` | **Yes** | Your Vercel URL, e.g. `https://meritpulse.vercel.app` |
| `CRON_SECRET` | **Yes** | Strong random secret used by Vercel Cron to call `/api/cron/reminders` |
| `REDIS_URL` | Optional | Redis URL for BullMQ worker queues |
| `RESEND_API_KEY` | Optional | Resend API key for transactional email delivery |
| `SMTP_HOST` | Optional | SMTP server hostname (omitting uses Resend or console fallback) |
| `SMTP_PORT` | Optional | Usually `587` or `465` |
| `SMTP_USER` | Optional | SMTP username |
| `SMTP_PASS` | Optional | SMTP password |
| `SMTP_FROM` | Optional | e.g. `MeritPulse <no-reply@yourdomain.com>` |
| `STRIPE_ENABLED` | Optional | `"false"` (default) or `"true"` for Stripe Test Mode |
| `STRIPE_SECRET_KEY` | Optional | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Optional | `whsec_...` |
| `STRIPE_PRO_PRICE_ID` | Optional | `price_...` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional | `pk_test_...` |

---

## 4. Production Reminders via Vercel Cron

`src/lib/cron.ts` automatically disables local `node-cron` when `VERCEL=1`. Instead, [`vercel.json`](./vercel.json) schedules a daily **Vercel Cron** job at `08:00 UTC` calling `/api/cron/reminders` with `Authorization: Bearer <CRON_SECRET>`.
