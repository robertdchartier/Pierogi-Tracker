# Pierogies Factory

## Overview

Mobile-first web app for Pierogies Factory, a Polish food truck + catering brand in Denver, CO. Features a loyalty rewards wallet with QR code and a food truck event tracker.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Frontend**: React + Vite + Tailwind CSS
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: Session-based (express-session + bcryptjs)
- **Build**: esbuild (CJS bundle)

## Features

- **Loyalty Rewards**: Digital loyalty card with QR code, points balance, transaction history, rewards catalog
- **Food Truck Tracker**: Map placeholder + list view of upcoming events in Denver
- **User Authentication**: Email/password signup and login with session persistence
- **Notification Preferences**: ZIP code radius-based truck alerts (structure ready for push notifications)
- **Dashboard**: Home page with points snapshot, next event, quick actions

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Tables

- `users` — User accounts with email/password auth and roles
- `events` — Food truck event locations with lat/lng, times, descriptions
- `reward_points` — Per-user points balance tracking
- `point_transactions` — History of points earned/redeemed
- `rewards_catalog` — Available rewards with point costs
- `notification_preferences` — User ZIP code and radius settings

## API Routes

- `/api/auth/*` — Register, login, logout, get current user
- `/api/events/*` — CRUD for food truck events
- `/api/rewards/*` — Balance, transactions, catalog, add-points, redeem
- `/api/notifications/*` — Preferences and radius check
- `/api/dashboard/summary` — Home page summary data

## Brand Identity

- Primary: Terracotta orange #C8581A
- Accent: Gold #D4A032
- Background: Warm cream #FDF6EC
- Text: Charcoal #2C2C2C
- Fonts: Playfair Display (headings), DM Sans (body)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
