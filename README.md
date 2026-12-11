<div align="center">

# Kata · काता

### Event Ticket Booking System — Atomic Inventory, Anti-Scalping Guardrails & Scannable M-Tickets

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2563EB?style=flat-square&logo=githubactions&logoColor=white)](./.github/workflows/ci.yml)
[![Tests](https://img.shields.io/badge/Tests-48%20Passing-16A34A?style=flat-square)](./TEST_REPORT.md)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-2563EB?style=flat-square&logo=typescript&logoColor=white)](./backend/tsconfig.json)
[![Architecture](https://img.shields.io/badge/Architecture-SOLID%20%2B%20TDD-09090B?style=flat-square)](#-architecture--solid-design)

**Kata · काता (अभ्यास)** is a full-stack Event Ticket Booking platform engineered with **Red-Green-Refactor TDD**, **SOLID layered TypeScript**, **atomic database transactions**, and an editorial **Electric Cobalt (`#2563EB`) · White · Jet Black** dot-matrix UI.

[Architecture](#-architecture--solid-design) · [Key Engineering Decisions](#-product-decisions--edge-cases-resolved) · [Quick Start](#-local-setup) · [API Reference](#-api-endpoints) · [Screenshots](#-screenshots) · [Test Report](./TEST_REPORT.md)

</div>

---

## Core Capabilities

| Domain | Capabilities |
| :--- | :--- |
| **Attendee Experience** | Dedicated editorial homepage with live M-Ticket preview, instant genre & Indian city chips, multi-criteria search (name, venue/city, category, date range, price range), atomic checkout (max 4 tickets/user/show), and interactive **scannable QR M-Ticket passes**. |
| **Organizer Console** | Role-isolated admin dashboard to create, edit, and delete events; toggle past-event visibility; and allocate seat batches (`+10`, `+25`, or custom) with live **Current → Adding → New Total** confirmation previews. |
| **Concurrency & Integrity** | Zero-oversell atomic seat locking inside `prisma.$transaction`, cumulative 4-ticket per-user cap enforcement, price-locked `totalPrice` snapshots, and automatic quota + seat restoration on cancellation. |
| **Security & Guardrails** | JWT authentication, `bcryptjs` password hashing, privilege-escalation guard on `/register`, sliding-window rate limiting (`429`), Zod input validation, and structured `400` JSON syntax error handling. |

---

## Tech Stack

- **Backend:** Node.js 20+, TypeScript, Express, Prisma ORM (SQLite), Zod, `jsonwebtoken`, `bcryptjs`
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, `qrcode.react`, Lucide Icons (`Space Grotesk`, `DM Sans`, `Space Mono`, `Noto Sans Devanagari`)
- **Testing & CI:** Vitest, Supertest, React Testing Library, GitHub Actions

---

## Architecture & SOLID Design

The backend strictly separates HTTP transport, schema validation, domain services, and Prisma persistence through **constructor dependency injection** and **interface segregation**:

```mermaid
flowchart LR
    Client["React 18 + Vite UI"] -->|"REST + JWT"| Routes["Express Routes & Rate Limiter"]
    Routes --> AuthMW["Auth / Admin Middleware"]
    AuthMW --> Controllers["Thin Controllers (SRP)"]
    Controllers --> Validators["Zod Validators (SRP)"]
    Controllers --> Services["Domain Services (DIP)"]
    Services -->|"Interfaces (ISP)"| RepoInterfaces["IUserRepository / IEventRepository / IBookingRepository"]
    RepoInterfaces -->|"Implementations (LSP)"| PrismaRepos["Prisma Repositories ($transaction)"]
    PrismaRepos --> DB[("SQLite via Prisma ORM")]
```

```text
backend/src/
├── config/          # Environment variables & Prisma singleton
├── errors/          # AppError hierarchy (OCP: extend without editing errorHandler)
├── middleware/      # JWT auth, Admin guard, sliding-window rate limiter, JSON/404/Prisma error handler
├── validators/      # Zod schemas (SRP: input validation & normalization isolated)
├── repositories/
│   ├── interfaces/  # IUserRepository, IEventRepository, IBookingRepository (ISP & DIP)
│   └── prisma/      # Prisma implementations with atomic $transaction updates (LSP)
├── services/        # AuthService, EventService, BookingService (DIP via constructor injection)
├── controllers/     # Thin HTTP handlers (SRP)
└── routes/          # Express route wiring
```

### How Atomic Booking & Anti-Scalping Work Together

```mermaid
sequenceDiagram
    participant U as Attendee
    participant API as BookingController + RateLimiter
    participant TX as PrismaBookingRepository ($transaction)
    participant DB as SQLite

    U->>API: POST /api/events/:id/book { numTickets }
    API->>TX: createBookingAtomic(userId, eventId, numTickets)
    TX->>DB: Fetch event & sum user's CONFIRMED tickets
    alt Event missing / in past / user total + numTickets > 4
        TX-->>API: Throw ValidationError (400)
    else Conditional atomic seat guard
        TX->>DB: UPDATE Event SET seatsAvailable = seatsAvailable - numTickets WHERE id = ? AND seatsAvailable >= numTickets
        alt 0 rows updated (concurrent oversell)
            TX-->>API: Throw ValidationError ("Not enough seats available")
        else 1 row updated
            TX->>DB: INSERT Booking (status = CONFIRMED, totalPrice = ticketPrice * numTickets)
            TX-->>API: 201 Created + Booking Pass
        end
    end
```

---

## Product Decisions & Edge Cases Resolved

1. **Anti-Scalping Per-User Ticket Cap (`MAX_TICKETS_PER_USER_PER_EVENT=4`):** Active confirmed bookings are capped at **4 tickets per attendee per show**—enforced atomically inside `PrismaBookingRepository` even under parallel requests—and allowance is restored automatically upon cancellation.
2. **Organizer vs. Attendee Role Separation:** In the UI, Admin accounts see an **Organizer View** on event cards (directing them to `/admin` rather than booking their own shows), while preserving full REST API compatibility.
3. **Sliding-Window API Rate Limiting:** Protects `/api/auth/*` and `/api/events/:id/book` from burst spam (`429 Too Many Requests`).
4. **Case-Insensitive `eventCode` Uniqueness:** Event codes are trimmed and normalized to uppercase on create/update so `"rock-01"` cannot collide with `"ROCK-01"`.
5. **Default Search Scope:** `GET /api/events/search` excludes expired past events by default unless `startDate` or admin `includePast=true` is provided.
6. **Date-Only `endDate` Boundary & Empty Query Params:** `YYYY-MM-DD` expands to `23:59:59.999Z`; blank query params preprocess to `undefined`; inverted date/price ranges return `400`.
7. **Price Snapshot Integrity & Privilege Escalation Guard:** `totalPrice` is locked at booking time (immune to later price edits), and `POST /api/auth/register` ignores any client-supplied `role` field.
8. **Explicit Confirmation Modals:** Destructive or inventory-changing actions (**Cancel Booking**, **Admin Add Seats**, **Admin Delete Event**) require explicit confirmation with impact previews.

---

## Local Setup

### Prerequisites
- **Node.js** 20+
- **npm** 10+

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure, Migrate & Seed Backend
```bash
cd backend
cp .env.example .env
npx prisma generate
npx prisma db push
npm run seed
```

Seeded demo accounts (also available via 1-click **Fill User / Fill Admin** buttons on `/auth`):
- **Attendee:** `user1@test.com` / `User@123`
- **Organizer (Admin):** `admin1@test.com` / `Admin@123`

### 3. Start Development Servers
From the repository root in two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:4000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

---

## Running Tests, Typecheck & Build

```bash
# Run all 48 backend & frontend tests
npm test

# Run with coverage
npm run test:coverage

# Strict TypeScript typecheck & production build
npm run lint
npm run build
```

See [TEST_REPORT.md](./TEST_REPORT.md) for the complete **48-test** breakdown (`35` backend Vitest + Supertest integration tests, `13` frontend React Testing Library tests) and coverage summary.

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new attendee account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/events` | Authenticated | List upcoming events (`?includePast=true` for Admin) |
| `GET` | `/api/events/search` | Authenticated | Filter by name, venue/city, category, date range, price range |
| `GET` | `/api/events/:id` | Authenticated | Fetch single event details |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update an existing event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets atomically (max 4 per user/event) |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seat inventory to an event |
| `GET` | `/api/bookings/me` | Authenticated | List logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Authenticated (Owner) | Cancel a confirmed booking before event start |

---

## Screenshots

### Attendee Experience

| Homepage (`/`) | Login & Registration (`/auth`) |
| :---: | :---: |
| ![Kata Homepage](./screenshots/01-homepage.png) | ![Login and Registration](./screenshots/06-login-register.png) |

| Events Dashboard (`/events`) | Filtered Category & City Search (`/events`) |
| :---: | :---: |
| ![Events Dashboard](./screenshots/02-events-dashboard.png) | ![Filtered Category and City Search](./screenshots/07-events-filtered-search.png) |

| Atomic Booking Modal | My Bookings & Scannable QR Pass (`/bookings`) |
| :---: | :---: |
| ![Booking Modal](./screenshots/03-booking-modal.png) | ![My Bookings & M-Ticket QR Pass Modal](./screenshots/04-my-bookings-qr.png) |

| Cancel Booking Confirmation (`/bookings`) |
| :---: |
| ![Cancel Booking Confirmation Modal](./screenshots/08-cancel-booking-modal.png) |

### Organizer Console

| Admin Console (`/admin`) | Seat Allocation Confirmation (`/admin`) |
| :---: | :---: |
| ![Admin Console](./screenshots/05-admin-console.png) | ![Admin Seat Allocation Confirmation](./screenshots/09-admin-add-seats-modal.png) |

| Delete Event Confirmation (`/admin`) |
| :---: |
| ![Admin Delete Event Confirmation](./screenshots/10-admin-delete-modal.png) |

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini):** Used as a pair-programming assistant throughout architecture design, TDD implementation, and UI refinement.

### How I Used AI
- Brainstormed the layered SOLID repository/service architecture, Prisma schema (`User`, `Event`, `Booking`), and edge-case/anti-scalping resolutions.
- Followed a strict **Red-Green-Refactor** workflow: wrote failing Supertest integration tests for Auth, Events, Bookings, concurrency races, and the 4-ticket per-user cap first, verified failures, then implemented minimal code to turn each suite green.
- Designed and built the `Kata · काता` frontend using an architectural-rails and dot-matrix design system (`DM Sans`, `Space Grotesk`, `Space Mono`, `Noto Sans Devanagari`) alongside real-world ticketing ideation (city filter chips, scannable QR M-Ticket pass stubs, organizer vs. attendee role separation), plus React Testing Library tests.
- Added the GitHub Actions CI pipeline and documentation.

### Reflection
Using AI inside a strict TDD loop accelerated scaffolding and UI craft while letting automated tests catch real edge cases early—such as empty search query coercion, malformed JSON returning 500s, and cumulative ticket-cap enforcement across multiple bookings. Curated session prompts are preserved in [`prompts/antigravity_session.jsonl`](./prompts/antigravity_session.jsonl).

---

<div align="center">

Built by **[Ashish](https://ashish-patil-portfolio.vercel.app/)**

</div>
