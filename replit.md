# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains the Local Service Market — a full-stack home services marketplace.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: express-session + connect-pg-simple (session-based, cookie httpOnly)
- **Password hashing**: bcryptjs

## Project: Local Service Market

A home-services marketplace where:
- **Customers** browse categories, book services, track status, and manage bookings
- **Professionals** accept/reject jobs, update job statuses
- **Admins** manage users, approve professionals, assign bookings

### Key Features
- Session-based auth with OTP verification (6-digit, 5 min expiry, displayed in server logs for demo)
- 3 role-based dashboards (customer, professional, admin)
- Booking workflow: pending → accepted → in_progress → completed/cancelled
- Color-coded booking status badges
- Real-time notification center
- Rule-based chatbot widget (floating, bottom-right, on all pages)
- Admin statistics dashboard

### Default Accounts
- **Admin**: admin@localservicemarket.com / (set via DB seed with bcrypt hash of "admin123")
- Register as Customer or Professional via /register

### OTP Note
In demo mode, OTP codes are printed to the API server console log instead of emailing.

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (auth, bookings, admin, chatbot)
│   └── local-service-market/ # React + Vite frontend
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Tables

- `users` — all users (customers, professionals, admins)
- `categories` — service categories (Plumbing, Electrical, Cleaning, etc.)
- `bookings` — booking records with unique LSM-xxx-xxx IDs
- `booking_status_history` — status change audit trail
- `notifications` — user notifications
- `otp_verifications` — OTP records with hash, expiry, attempt count
- `session` — express-session table (auto-created by connect-pg-simple)

## API Routes (all under /api)

- `/auth/*` — register, login, logout, verify-otp, resend-otp, me
- `/services/categories` — CRUD for service categories
- `/bookings` — create, list, get detail, update status, assign
- `/professionals` — list and approve/reject
- `/notifications` — list and mark as read
- `/admin/users` — list and delete users
- `/admin/stats` — dashboard statistics
- `/chatbot/message` — rule-based FAQ chatbot
- `/profile` — get and update user profile

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
