# Test & Code Quality Report — Kata · काता

**Project:** Event Ticket Booking System (`Kata · काता`)  
**Verification Status:** All **48 / 48** automated tests passing · TypeScript strict check clean · Production bundles clean

---

## 1. Executive Test Summary

| Layer | Runner | Test Files | Total Tests | Passed | Failed |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Backend** | `vitest run --coverage` + Supertest | 4 (`auth.test.ts`, `events.test.ts`, `bookings.test.ts`, `services.unit.test.ts`) | 35 | 35 | 0 |
| **Frontend** | `vitest run --coverage` + React Testing Library | 6 (`HomePage.test.tsx`, `EventCard.test.tsx`, `BookingModal.test.tsx`, `SearchFilterBar.test.tsx`, `MyBookingsPage.test.tsx`, `AdminPage.test.tsx`) | 13 | 13 | 0 |
| **Total** | **Vitest (v2.1.9)** | **10** | **48** | **48** | **0** |

---

## 2. Frontend Coverage Snapshot (`v8`)

| Scope | Statements | Branches | Functions | Lines |
| :--- | :---: | :---: | :---: | :---: |
| **All Frontend Files** | `69.84%` | `74.15%` | `45.56%` | `69.84%` |
| **`src/components/`** | `88.32%` | `85.91%` | `53.57%` | `88.32%` |
| `BookingModal.tsx` | `99.31%` | `90.47%` | `100%` | `99.31%` |
| `TicketShowcase.tsx` | `98.66%` | `100%` | `50%` | `98.66%` |
| `TicketPassModal.tsx` | `96.55%` | `20%` | `25%` | `96.55%` |
| `SearchFilterBar.tsx` | `96.00%` | `93.33%` | `38.46%` | `96.00%` |
| `EventCard.tsx` | `94.00%` | `88.23%` | `100%` | `94.00%` |
| `HomePage.tsx` | `96.57%` | `33.33%` | `100%` | `96.57%` |
| `MyBookingsPage.tsx` | `92.85%` | `80.95%` | `58.33%` | `92.85%` |
| `AdminPage.tsx` | `86.19%` | `62.79%` | `28.57%` | `86.19%` |

---

## 3. Code Quality & Engineering Standards

| Quality Dimension | Implementation |
| :--- | :--- |
| **SOLID Architecture** | **SRP:** Thin controllers, isolated Zod validators, and single-purpose services. **OCP:** Extensible `AppError` hierarchy (`ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`, `RateLimitError`). **ISP & DIP:** Services depend on `IUserRepository`, `IEventRepository`, and `IBookingRepository` interfaces injected via constructors. **LSP:** In-memory fake repositories and Prisma repositories are interchangeable in unit vs. integration tests. |
| **Concurrency & Data Integrity** | `PrismaBookingRepository.createBookingAtomic` executes inside `prisma.$transaction` with conditional `updateMany` (`seatsAvailable >= numTickets`) and cumulative per-user cap checks (`MAX_TICKETS_PER_USER_PER_EVENT=4`), preventing overselling and parallel cap-bypass races. |
| **Type Safety** | Strict TypeScript (`tsc --noEmit` on backend, `tsc -b --noEmit` on frontend) passes with **0 errors**. |
| **Input & Transport Safety** | Zod schemas validate and normalize all payloads/queries; malformed JSON returns structured `400` responses; sliding-window rate limiter guards auth and booking endpoints (`429`). |
| **UI Accessibility & Confirmation** | Explicit `<label>` associations on all form controls, keyboard/ARIA modal roles, and confirmation dialogs with impact previews before cancelling bookings, adding seat batches, or deleting events. |
| **Continuous Integration** | `.github/workflows/ci.yml` enforces `npm run lint`, `npm test`, and `npm run build` on every push and pull request. |

---

## 4. Covered Test Scenarios

### Auth & Middleware (`backend/tests/auth.test.ts`)
- User registration with `bcryptjs` password hashing & JWT issuance (omits `passwordHash`)
- Privilege escalation protection (`role: "admin"` in register body is ignored)
- Email whitespace & casing normalization across register and login
- Duplicate email rejection (`409 Conflict`) and invalid input rejection (`400 Bad Request`)
- Login with valid credentials (`200 OK`), wrong password (`401`), non-existent email (`401`)
- Malformed JSON payload handling (`400 Invalid JSON payload`), invalid Bearer token (`401`), unknown route (`404 JSON`)

### Events (`backend/tests/events.test.ts`)
- Unauthenticated access blocked (`401 Unauthorized`)
- Admin-only creation, update, and deletion (`403 Forbidden` for regular users)
- Case-insensitive `eventCode` uniqueness (`rock-01` vs `ROCK-01` -> `409 Conflict`), while allowing an event to retain its own code on update
- Input validation for negative price, fractional/negative seats, empty update body, and non-existent event IDs (`404`)
- Upcoming events filter (past events excluded, sorted ascending by `dateTime`) and single event lookup (`GET /api/events/:id`)
- Case-insensitive multi-criteria search (`name`, `venue`, `category`, `startDate`/`endDate` including `YYYY-MM-DD` end-of-day, `minPrice`/`maxPrice`), default exclusion of past events in search, empty query param tolerance, and inverted range rejection (`400`)

### Bookings (`backend/tests/bookings.test.ts`)
- Atomic ticket booking with `totalPrice` snapshot (`ticketPrice * tickets`) and `seatsAvailable` decrement
- Price snapshot preserved even if event `ticketPrice` is later updated
- Per-user per-event **4-ticket anti-scalping cap** enforced across multiple bookings, with allowance restored on cancellation
- Rejects non-whole or `< 1` ticket counts and over-booking (`tickets > seatsAvailable`) without mutating inventory
- Rejects booking past events
- Concurrent booking race tests (`Promise.all`): prevents overselling seats across different users AND prevents the same user from bypassing the 4-ticket cap via simultaneous requests
- Admin-only `add-seats` endpoint
- User-scoped `GET /api/bookings/me`
- Owner-only cancellation before event start (blocks even admins from cancelling another user's booking), restores seats, blocks double-cancel, and handles concurrent double-cancel races atomically

### Service & Middleware Unit Tests (`backend/tests/services.unit.test.ts`)
- Pure unit tests for `EventService` and `BookingService` using in-memory fake repositories (verifying SOLID DIP/LSP)
- Unit test for `createRateLimiter` verifying `429 Too Many Requests` enforcement after threshold

### Frontend (`frontend/tests/`)
- `HomePage`: renders `Kata · काता` branding, Hindi subtitle, and platform pillars
- `EventCard`: renders event details, disables `Book` when sold out or started, and shows `Organizer View` for admin accounts
- `BookingModal`: computes live total price, submits valid ticket counts, validates invalid/excess counts inline, and supports `+`/`-` stepper buttons
- `SearchFilterBar`: submits filter criteria and resets cleanly
- `MyBookingsPage`: displays M-Ticket stubs, filters by `confirmed`/`cancelled` tabs, opens M-Ticket Pass Modal with real scannable QR SVG & pass code, and renders `Cancel Booking` confirmation modal only for confirmed upcoming events
- `AdminPage`: renders explicit accessible `<label>` markers for every event creation/editing field and shows confirmation modals with preview before adding seats or deleting events

---

## 5. Verification Commands

```bash
npm test            # Run all 48 backend & frontend tests
npm run test:coverage  # Run full suite with v8 coverage reports
npm run lint        # Strict TypeScript typecheck (backend + frontend)
npm run build       # Production TypeScript & Vite build
```
