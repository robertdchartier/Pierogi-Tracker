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

- **Loyalty Rewards**: Digital loyalty card with QR code, points balance, transaction history, rewards catalog, tier system
- **Psychological Engagement**: Tier badges (Bronze/Silver/Gold/Black), streak multipliers, near-reward boosts, mystery reward reveals, sorted catalog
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
- `user_streaks` — Weekly visit tracking for streak multipliers (2+ visits=1.2×, 3+=1.5×, 5+=2×)
- `near_reward_boosts` — 24hr 2× boosts granted when within 50pts of a reward
- `mystery_rewards` — Surprise rewards (free topping +120pts, free side +80pts, 48hr 1.5× boost) granted on ~30% of redemptions

## API Routes

- `/api/auth/*` — Register, login, logout, get current user
- `/api/events/*` — CRUD for food truck events
- `/api/rewards/*` — Balance, status (tier/streak/boost/mystery), transactions, catalog, add-points (with streak multiplier), redeem (with mystery reward)
- `/api/notifications/*` — Preferences and radius check
- `/api/dashboard/summary` — Home page summary data

## Brand Identity (locked tokens)

- **Primary (Brand Red)**: #8B2C2C — buttons, headers, active nav, accents
- **Primary Hover**: #A33636
- **Golden Accent**: #C89B3C — highlights, badges, card stripes
- **Background**: #F7F1E8 — warm cream page background
- **Alt Section BG**: #F4ECE2 — inputs, muted sections
- **Warm Beige**: #E8D8C3 — dividers, inactive states
- **Dark Text**: #1F1F1F
- **Muted Text**: #6B6B6B
- **Border**: #E2E2E2
- **Card BG**: #FFFFFF
- **Fonts**: Playfair Display (headings/serif), Inter (body/sans)
- **Border Radius**: 8px
- **Shadow**: 0 4px 12px rgba(0,0,0,0.08)
- **Brand Assets** (in `attached_assets/`):
  - Logo: `Pierogies_Logo_1776221793914.JPG` — imported via `@assets/` alias
  - Truck photo: `Truck_1776221821381.jpg`
  - Food plate: `Pierogie_Plate_1776221865173.webp`
  - Polish platter: `Polish_Platter_1776221821379.jpg`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
