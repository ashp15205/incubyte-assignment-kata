# Test Report — Kata · काता (Event Ticket Booking System)

## Summary

| Suite | Test Files | Total Tests | Passed | Failed |
| --- | --- | --- | --- | --- |
| Backend (`vitest run --coverage`) | 4 (`auth.test.ts`, `events.test.ts`, `bookings.test.ts`, `services.unit.test.ts`) | 35 | 35 | 0 |
| Frontend (`vitest run --coverage`) | 6 (`HomePage.test.tsx`, `EventCard.test.tsx`, `BookingModal.test.tsx`, `SearchFilterBar.test.tsx`, `MyBookingsPage.test.tsx`, `AdminPage.test.tsx`) | 13 | 13 | 0 |
| **Total** | **10** | **48** | **48** | **0** |

## Covered Scenarios

### Auth & Middleware (`backend/tests/auth.test.ts`)
- User registration with bcrypt password hashing & JWT issuance (omits `passwordHash`)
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

### Service Unit Tests (`backend/tests/services.unit.test.ts`)
- Pure unit tests for `EventService` and `BookingService` using in-memory fake repositories (verifying SOLID DIP/LSP)
- Unit test for `createRateLimiter` verifying `429 Too Many Requests` enforcement after threshold

### Frontend (`frontend/tests/`)
- `HomePage`: renders `Kata · काता` branding, Hindi subtitle, and craftsmanship pillars
- `EventCard`: renders event details, disables `Book` when sold out or started, and shows `Organizer View` for admin accounts
- `BookingModal`: computes live total price, submits valid ticket counts, validates invalid/excess counts inline, and supports `+`/`-` stepper buttons
- `SearchFilterBar`: submits filter criteria and resets cleanly
- `MyBookingsPage`: displays M-Ticket stubs, filters by `confirmed`/`cancelled` tabs, opens M-Ticket Pass Modal with real scannable QR SVG & pass code, and renders `Cancel Booking` only for confirmed upcoming events
- `AdminPage`: renders explicit accessible `<label>` markers for every event creation/editing field and shows confirmation modals with preview before adding seats or deleting events
