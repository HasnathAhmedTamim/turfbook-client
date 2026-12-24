# TurfBook Client

Next.js App Router frontend for TurfBook.

## Features

- Dark, responsive sports-booking experience
- Player, owner, and admin role redirects
- Public turf search, filters, sorting, pagination, and details
- Player slot selection and booking history
- Owner turf management and booking requests
- Stripe payment states
- Real role dashboards and admin controls

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui and Base UI

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

The app runs at `http://localhost:3000`.

## Environment variables

- `API_URL` – server URL used by the Next.js server and BFF proxy
- `NEXT_PUBLIC_APP_URL` – public client URL
- `NEXT_PUBLIC_API_URL` – optional public API URL

## Vercel deployment

Set `API_URL` to the live Render Express URL, for example:

`https://turfbook-server.onrender.com`

Set `NEXT_PUBLIC_APP_URL` to the live Vercel URL.

The Next.js `/api/*` proxy must forward cookies and CSRF headers to the Express server. Production should use HTTPS so the JWT cookie's `Secure` setting works.
