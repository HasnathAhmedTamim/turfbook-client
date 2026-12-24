# TurfBook Client

Next.js frontend for TurfBook, a turf booking system.

## Roles
- Player: browse turfs, book slots, pay
- Turf Owner: manage turfs and bookings
- Admin: manage users, roles, turfs, bookings, and payments

## Tech Stack
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui

## Setup
```bash
npm install
cp .env.example .env.local
npm run dev
```

App runs at `http://localhost:3000`.

## Environment Variables
- `NEXT_PUBLIC_API_URL` – backend API URL

## Current Status
Project foundation is ready. Auth, turf listing, booking, and payments are not implemented yet.
