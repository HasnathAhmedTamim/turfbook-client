# TurfBook Client

Next.js App Router frontend for TurfBook.

## Problem
Booking a sports turf in Dhaka usually means phone calls and chat messages, with double bookings and no payment record. TurfBook lets players browse turfs, pick an hourly slot, pay online and track the booking, while owners approve or decline requests and admins oversee everything.

## Roles
| Role | Lands on | Menu | Can do |
|---|---|---|---|
| Player | `/dashboard` | Overview, My bookings, Browse turfs | Browse turfs, hold an hourly slot, pay with Stripe, view history with payment status, cancel own bookings |
| Owner | `/owner` | Overview, My turfs, Requests | Create/edit/delete own turfs, approve or decline requests for own turfs, see revenue |
| Admin | `/admin` | Overview, Users, Turfs, Bookings, Payments | See all users, change roles, block users, manage any turf or booking, see all payments and platform stats |

Access is enforced on the server (`authenticate` + `authorize(...)` middleware, plus ownership checks). The frontend layouts (`/dashboard`, `/owner`, `/admin`) only redirect the wrong role away for convenience.

## Live links
- Client: https://turfbook-client-ten.vercel.app
- Server: https://turfbook-server-2huy.onrender.com
- Client repo: https://github.com/HasnathAhmedTamim/turfbook-client
- Server repo: https://github.com/HasnathAhmedTamim/turfbook-server

## Test logins (password `Test1234!`)
- Player: `player@turfbook.test`
- Owner: `owner@turfbook.test`
- Admin: `admin@turfbook.test`

## Where the JWT is stored, and why
The server signs a JWT on login and sets it in an `HttpOnly`, `Secure`, `SameSite` cookie. JavaScript cannot read an HttpOnly cookie, so an XSS bug cannot steal the token, which is the risk with `localStorage`. Because cookies are sent automatically, state-changing requests also need a CSRF token (double-submit cookie plus `x-csrf-token` header). All secrets live in environment variables.

## Design decisions

### UI: one guard and one shell per role
Each area has a single layout (`RoleLayout`) that checks the user once and keeps the sidebar mounted while pages change, so navigation is smooth and no page repeats auth code. Lists are tables with icon actions and status badges, because owners and admins scan many rows.

### Next.js proxy (BFF) in front of Express
The browser only talks to the Next.js `/api/*` route, which forwards to Express. This keeps the auth cookie first-party on the Vercel domain (no cross-site cookie problems), avoids CORS, and hides the real API URL. The trade-off is one extra hop per request.

## Features

- Role-based dashboards for player, owner and admin, each with its own sidebar menu
- Email and password auth plus Google sign-in, with redirect back to the page you tried to open
- Public turf listing with server-side search, filters, sorting and pagination
- Hourly slot booking with double-booking protection, Stripe sandbox payment and booking history with payment status
- Owner turf CRUD and approve or decline of booking requests
- Admin tools: users (role change, block), turfs, bookings and payments
- Responsive tables with icon actions, loading skeletons, empty and error states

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

`https://turfbook-server-2huy.onrender.com`

Set `NEXT_PUBLIC_APP_URL` to the live Vercel URL.

The Next.js `/api/*` proxy must forward cookies and CSRF headers to the Express server. Production should use HTTPS so the JWT cookie's `Secure` setting works.
