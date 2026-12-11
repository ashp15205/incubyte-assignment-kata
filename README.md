# Kata · काता — Live Event Ticketing

> **Kata · काता (अभ्यास)** — A full-stack Event Ticket Booking System built following **Red-Green-Refactor TDD**, **SOLID architecture**, atomic database transactions, and an editorial developer-craft UI built around crisp architectural rails, dot-matrix precision, and anti-scalping ticketing guardrails.

## Tech Stack

- **Backend:** Node.js, TypeScript, Express, Prisma ORM (SQLite), Zod, JWT (`jsonwebtoken`), `bcryptjs`
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons (`DM Sans`, `Space Grotesk`, `Space Mono`, `Noto Sans Devanagari`)
- **Testing & CI:** Vitest, Supertest, React Testing Library, GitHub Actions

## Architecture & SOLID Design

```text
backend/src/
├── config/          # Environment variables & Prisma singleton
├── errors/          # AppError hierarchy (OCP: extend without editing errorHandler)
├── middleware/      # JWT auth, Admin guard, rate limiter, JSON/404/Prisma error handler
├── validators/      # Zod schemas (SRP: input validation & normalization isolated)
├── repositories/
│   ├── interfaces/  # IUserRepository, IEventRepository, IBookingRepository (ISP & DIP)
│   └── prisma/      # Prisma implementations with atomic $transaction updates (LSP)
├── services/        # AuthService, EventService, BookingService (DIP via constructor injection)
├── controllers/     # Thin HTTP handlers (SRP)
└── routes/          # Express route wiring
```

## Product Decisions & Ambiguities Resolved

1. **Anti-Scalping Per-User Ticket Cap (`MAX_TICKETS_PER_USER_PER_EVENT=4`):** Active confirmed bookings are capped at 4 tickets per user per event—enforced atomically inside `PrismaBookingRepository`—and allowance is restored automatically upon cancellation.
2. **Organizer vs. Attendee Role Separation:** In the UI, Admin accounts see an **Organizer View** on event cards (redirecting to the Admin Console rather than booking their own shows), while the core API contract remains intact.
3. **API Rate Limiting:** Sliding-window rate limiter protects `/api/auth/*` and `/api/events/:id/book` from burst spam (`429 Too Many Requests`).
4. **Case-Insensitive `eventCode` Uniqueness:** Event codes are trimmed and normalized to uppercase on create/update so `"rock-01"` cannot collide with `"ROCK-01"`.
5. **Default Search Scope:** `GET /api/events/search` excludes expired past events by default unless a `startDate` or admin `includePast=true` is provided.
6. **Date-Only `endDate` Boundary & Empty Query Params:** `YYYY-MM-DD` expands to `23:59:59.999Z`; blank query params preprocess to `undefined`; inverted ranges return `400`.
7. **Concurrent Booking & Double-Cancellation Races:** `PrismaBookingRepository` uses `prisma.$transaction` with conditional `updateMany` checks to prevent overselling or double-cancelling.
8. **Price Snapshot Integrity & Privilege Escalation Guard:** `totalPrice` is locked at booking time, and `POST /api/auth/register` ignores any client-supplied `role` field.

## Local Setup

### Prerequisites
- Node.js 20+
- npm 10+

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure & Seed Backend
```bash
cd backend
cp .env.example .env
npx prisma generate
npx prisma db push
npm run seed
```
Seeded demo accounts (also available via 1-click **Fill User / Fill Admin** buttons on `/auth`):
- **User:** `user1@test.com` / `User@123`
- **Admin:** `admin1@test.com` / `Admin@123`

### 3. Run Backend & Frontend
In two terminals from the repository root:
```bash
# Terminal 1 (Backend on http://localhost:4000)
npm run dev:backend

# Terminal 2 (Frontend on http://localhost:5173)
npm run dev:frontend
```

## Running Tests & Coverage

```bash
# Run all backend & frontend tests
npm test

# Run with coverage
npm run test:coverage

# Typecheck & production build
npm run lint
npm run build
```

See [TEST_REPORT.md](./TEST_REPORT.md) for the full **48-test** & coverage summary.

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Log in and receive JWT |
| GET | `/api/events` | Authenticated | List upcoming events (`?includePast=true` for Admin) |
| GET | `/api/events/search` | Authenticated | Search by name, venue, category, date range, price range |
| GET | `/api/events/:id` | Authenticated | Get single event details |
| POST | `/api/events` | Admin | Create an event |
| PUT | `/api/events/:id` | Admin | Update an event |
| DELETE | `/api/events/:id` | Admin | Delete an event |
| POST | `/api/events/:id/book` | Authenticated | Book tickets atomically (max 4 per user/event) |
| POST | `/api/events/:id/add-seats` | Admin | Add seats to an event |
| GET | `/api/bookings/me` | Authenticated | List logged-in user's bookings |
| POST | `/api/bookings/:id/cancel` | Authenticated (Owner) | Cancel a booking before event start |

## Screenshots

### 1. Homepage (`/`)
![Kata Homepage](./screenshots/01-homepage.png)

### 2. Login & Registration (`/auth`)
![Login and Registration](./screenshots/06-login-register.png)

### 3. Events Dashboard (`/events`)
![Events Dashboard](./screenshots/02-events-dashboard.png)

### 4. Filtered Category & City Search (`/events`)
![Filtered Category and City Search](./screenshots/07-events-filtered-search.png)

### 5. Booking Modal
![Booking Modal](./screenshots/03-booking-modal.png)

### 6. My Bookings & M-Ticket QR Pass Modal (`/bookings`)
![My Bookings & M-Ticket QR Pass Modal](./screenshots/04-my-bookings-qr.png)

### 7. Cancel Booking Confirmation Modal (`/bookings`)
![Cancel Booking Confirmation Modal](./screenshots/08-cancel-booking-modal.png)

### 8. Admin Console (`/admin`)
![Admin Console](./screenshots/05-admin-console.png)

### 9. Admin Seat Allocation Confirmation (`/admin`)
![Admin Seat Allocation Confirmation](./screenshots/09-admin-add-seats-modal.png)

### 10. Admin Delete Event Confirmation (`/admin`)
![Admin Delete Event Confirmation](./screenshots/10-admin-delete-modal.png)

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini):** Used as a pair-programming assistant throughout the kata.

### How I Used AI
- Brainstormed the layered SOLID repository/service architecture, Prisma schema (`User`, `Event`, `Booking`), and edge-case/anti-scalping resolutions.
- Followed a strict **Red-Green-Refactor** workflow: wrote failing Supertest integration tests for Auth, Events, Bookings, concurrency races, and the 4-ticket per-user cap first, verified failures, then implemented minimal code to turn each suite green.
- Designed and built the `Kata · काता` frontend using an architectural-rails and dot-matrix design system (`DM Sans`, `Space Grotesk`, `Space Mono`, `Noto Sans Devanagari`) alongside real-world ticketing ideation (city filter chips, scannable QR M-Ticket pass stubs, organizer vs. attendee role separation), plus React Testing Library tests.
- Added the GitHub Actions CI pipeline and documentation.

### Reflection
Using AI inside a strict TDD loop accelerated scaffolding and UI craft while letting automated tests catch real edge cases early—such as empty search query coercion, malformed JSON returning 500s, and cumulative ticket-cap enforcement across multiple bookings. Curated session prompts are preserved in [`prompts/antigravity_session.jsonl`](./prompts/antigravity_session.jsonl).
