# KataPass · कातापास — Event Ticket Booking Kata

> **Kata · काता (अभ्यास)** — A full-stack Event Ticket Booking System built following **Red-Green-Refactor TDD**, **SOLID architecture**, atomic database transactions, and a precision developer-craft UI inspired by [context.dev](https://www.context.dev/) with bilingual English + Hindi branding.

## Tech Stack

- **Backend:** Node.js, TypeScript, Express, Prisma ORM (SQLite), Zod, JWT (`jsonwebtoken`), `bcryptjs`
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons (`Rethink Sans`, `Doto`, `JetBrains Mono`, `Noto Sans Devanagari`)
- **Testing & CI:** Vitest, Supertest, React Testing Library, GitHub Actions

## Architecture & SOLID Design

```text
backend/src/
├── config/          # Environment variables & Prisma singleton
├── errors/          # AppError hierarchy (OCP: extend without editing errorHandler)
├── middleware/      # JWT authentication, Admin role guard, JSON/404/Prisma error handler
├── validators/      # Zod schemas (SRP: input validation & normalization isolated)
├── repositories/
│   ├── interfaces/  # IUserRepository, IEventRepository, IBookingRepository (ISP & DIP)
│   └── prisma/      # Prisma implementations with atomic $transaction updates (LSP)
├── services/        # AuthService, EventService, BookingService (DIP via constructor injection)
├── controllers/     # Thin HTTP handlers (SRP)
└── routes/          # Express route wiring
```

## Ambiguities Identified & Resolved

1. **Case-Insensitive `eventCode` Uniqueness:** Event codes are trimmed and normalized to uppercase on create/update so `"rock-01"` cannot collide with `"ROCK-01"`.
2. **Default Search Scope:** `GET /api/events/search` excludes expired past events by default unless a `startDate` or admin `includePast=true` is provided, preventing stale events from leaking into user search results.
3. **Date-Only `endDate` Boundary:** Passing `endDate=YYYY-MM-DD` (such as from HTML `<input type="date">`) expands to `23:59:59.999Z` so events occurring later that day are included; inverted price or date ranges return `400`.
4. **Empty Query Parameters:** Blank search params (`?name=&minPrice=&startDate=`) are preprocessed to `undefined` instead of coercing `""` to `0` or failing date parsing.
5. **Concurrent Booking & Double-Cancellation Races:** `PrismaBookingRepository` wraps seat decrements and cancellations in `prisma.$transaction` with conditional `updateMany` checks (`seatsAvailable >= tickets` and `dateTime > now`; `status === 'confirmed'`).
6. **Price Snapshot Integrity:** `totalPrice` is computed and persisted at booking time (`ticketPrice * tickets`) so later admin price edits never mutate historical bookings.
7. **Privilege Escalation Guard:** `POST /api/auth/register` ignores any client-supplied `role` field and always provisions `'user'`.
8. **Malformed JSON & Unknown Routes:** Body-parser `SyntaxError` returns `400 Invalid JSON payload` and unmatched paths return JSON `404`.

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
- **User:** `user@incubyte.co` / `User@123`
- **Admin:** `admin@incubyte.co` / `Admin@123`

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

See [TEST_REPORT.md](./TEST_REPORT.md) for the full 41-test & coverage summary.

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
| POST | `/api/events/:id/book` | Authenticated | Book tickets atomically |
| POST | `/api/events/:id/add-seats` | Admin | Add seats to an event |
| GET | `/api/bookings/me` | Authenticated | List logged-in user's bookings |
| POST | `/api/bookings/:id/cancel` | Authenticated (Owner) | Cancel a booking before event start |

## Screenshots

> Add screenshots of the Login/Register split card, Upcoming Events dot-matrix dashboard, Booking Modal, My Bookings ticket stubs, and Admin Console after running locally or deploying.

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini):** Used as a pair-programming assistant throughout the kata.

### How I Used AI
- Brainstormed the layered SOLID repository/service architecture, Prisma schema (`User`, `Event`, `Booking`), and edge-case resolutions.
- Followed a strict **Red-Green-Refactor** workflow: wrote failing Supertest integration tests for Auth, Events, Bookings, concurrency races, and ambiguities first, verified failures, then implemented minimal code to turn each suite green.
- Redesigned the React + Tailwind UI inspired by `context.dev` (dot-matrix surfaces, cobalt/ink contrast, `Rethink Sans` + `Doto` + `Noto Sans Devanagari` typography) with KataPass / कातापास Indian craftsmanship branding, and added React Testing Library component tests.
- Added the GitHub Actions CI pipeline and documentation.

### Reflection
Using AI inside a strict TDD loop accelerated scaffolding and UI craft while letting automated tests catch real edge cases early—such as empty search query coercion, malformed JSON returning 500s, and controlled numeric input handling in the booking modal. Full, unedited session logs are preserved in [`prompts/`](./prompts/).
