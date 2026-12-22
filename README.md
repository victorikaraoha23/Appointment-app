# Appointly

Simple appointment booking for service businesses.

## What it is

Appointly lets service businesses (barbers, tutors, consultants, therapists) set their availability, share a booking link, and let clients book appointments online. Automatic email confirmations included.

## Tech stack

- **Next.js 16** (App Router) + **React 19**
- **TypeScript strict**
- **shadcn/ui** + **Tailwind CSS**
- **Supabase Auth** + **Neon Postgres** via Drizzle ORM
- **Paddle** payments
- **Resend** transactional email
- **Vercel AI Gateway** (free models)
- **Sentry** error tracking
- **PostHog** analytics
- **Linear** issue tracking
- **Vitest** unit tests + **Playwright** E2E tests
- **GitHub Actions** CI (lint, typecheck, test, build, E2E, Snyk)

## Setup

```bash
git clone <your-repo>
cd appointly
npm ci
cp .env.example .env.local
# Edit .env.local with your values
npm run dev
```

## Environment variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Neon Postgres connection string |
| `JWT_SECRET` | Signing key (`openssl rand -base64 32`) |
| `RESEND_API_KEY` | Resend API key |
| `PADDLE_API_KEY` | Paddle API key |
| `PADDLE_VENDOR_ID` | Paddle vendor ID |
| `VERCEL_AI_GATEWAY_URL` | Vercel AI Gateway URL |
| `VERCEL_AI_API_KEY` | Vercel AI Gateway key |
| `NEXT_PUBLIC_APP_URL` | Your app URL |

## Available scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run typecheck` | TypeScript type check |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:push` | Push schema to database |

## CI

GitHub Actions runs on every push:
1. `npm ci` — install dependencies
2. `npm run typecheck` — TypeScript check
3. `npm run lint` — ESLint
4. `npm run test` — Vitest unit tests
5. `npm run build` — Next.js production build
6. `snyk test` — Security vulnerability scan
7. `npm run test:e2e` — Playwright E2E tests (requires env vars)

## Deployment

Connect your GitHub repository to Vercel and configure the environment variables listed above. No `vercel.json` needed — Next.js is auto-detected.
