# StagePass — Event Ticket Booking System

A full-stack Event Ticket Booking System built following **Test-Driven Development (Red-Green-Refactor)**, **SOLID principles**, and **clean layered architecture**.

## Tech Stack

- **Backend:** Node.js, TypeScript, Express, Prisma ORM (SQLite), Zod, JWT (`jsonwebtoken`), `bcryptjs`
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **Testing & CI:** Vitest, Supertest, React Testing Library, GitHub Actions

## Architecture & SOLID Design

```text
backend/src/
├── config/          # Environment variables & Prisma singleton
├── errors/          # AppError hierarchy (OCP: extend without editing errorHandler)
├── middleware/      # JWT authentication, Admin role guard, centralized error handler
├── validators/      # Zod schemas (SRP: input validation isolated from business logic)
├── repositories/
│   ├── interfaces/  # IUserRepository, IEventRepository, IBookingRepository (ISP & DIP)
│   └── prisma/      # Prisma implementations with atomic $transaction updates (LSP)
├── services/        # AuthService, EventService, BookingService (DIP via constructor injection)
├── controllers/     # Thin HTTP handlers (SRP)
└── routes/          # Express route wiring
```

- **Atomic Seat Inventory & Cancellation:** `PrismaBookingRepository` uses `prisma.$transaction` with conditional `updateMany` checks (`seatsAvailable >= tickets` and `dateTime > now` for booking; `status === 'confirmed'` for cancellation) to prevent overselling or double-cancellation under concurrent requests.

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
Seeded demo accounts:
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

See [TEST_REPORT.md](./TEST_REPORT.md) for the full test & coverage summary.

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Log in and receive JWT |
| GET | `/api/events` | Authenticated | List upcoming events |
| GET | `/api/events/search` | Authenticated | Search by name, venue, category, date range, price range |
| POST | `/api/events` | Admin | Create an event |
| PUT | `/api/events/:id` | Admin | Update an event |
| DELETE | `/api/events/:id` | Admin | Delete an event |
| POST | `/api/events/:id/book` | Authenticated | Book tickets for an event |
| POST | `/api/events/:id/add-seats` | Admin | Add seats to an event |
| GET | `/api/bookings/me` | Authenticated | List logged-in user's bookings |
| POST | `/api/bookings/:id/cancel` | Authenticated (Owner) | Cancel a booking before event start |

## Screenshots

> Add screenshots of the Upcoming Events dashboard, Booking modal, My Bookings page, and Admin panel after running locally or deploying.

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini):** Used as a pair-programming assistant throughout the kata.

### How I Used AI
- Brainstormed the layered SOLID repository/service architecture and Prisma schema (`User`, `Event`, `Booking`).
- Followed a strict **Red-Green-Refactor** workflow: wrote failing Supertest integration tests for Auth, Events, and Bookings first, verified failures, then implemented the minimal repository/service/controller code to make each suite pass.
- Generated initial React + Tailwind component scaffolding (`EventCard`, `BookingModal`, `SearchFilterBar`, `AdminPage`) and React Testing Library component tests; caught and fixed a controlled-input UX bug in `BookingModal` surfaced by the component test.
- Added the GitHub Actions CI pipeline and documentation.

### Reflection
Using AI within a disciplined TDD loop kept the feedback cycle fast while ensuring every business rule (unique event codes, whole-number ticket validation, past-event guards, owner-only cancellation, and atomic seat updates) was verified by automated tests before moving forward. Full, unedited session logs are preserved in [`prompts/`](./prompts/).
