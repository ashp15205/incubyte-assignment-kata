# Test Report — Event Ticket Booking System

## Summary

| Suite | Test Files | Total Tests | Passed | Failed |
| --- | --- | --- | --- | --- |
| Backend (`vitest run --coverage`) | 4 (`auth.test.ts`, `events.test.ts`, `bookings.test.ts`, `services.unit.test.ts`) | 32 | 32 | 0 |
| Frontend (`vitest run --coverage`) | 4 (`EventCard.test.tsx`, `BookingModal.test.tsx`, `SearchFilterBar.test.tsx`, `MyBookingsPage.test.tsx`) | 7 | 7 | 0 |
| **Total** | **8** | **39** | **39** | **0** |

## Backend Coverage (`v8`)

- **All files:** 95.15% Statements | 86.09% Branches | 98.55% Functions | 95.15% Lines
- `src/services/*`: **100%** Statements
- `src/validators/*`: **100%** Statements
- `src/routes/*`: **100%** Statements
- `src/errors/AppError.ts`: **100%** Statements
- `src/repositories/prisma/*`: **98.78%** Statements
- `src/controllers/*`: **90.24%** Statements

## Covered Scenarios

### Auth & Middleware (`tests/auth.test.ts`)
- User registration with bcrypt password hashing & JWT issuance (omits `passwordHash`)
- Privilege escalation protection (`role: "admin"` in register body is ignored)
- Email whitespace & casing normalization across register and login
- Duplicate email rejection (`409 Conflict`) and invalid input rejection (`400 Bad Request`)
- Login with valid credentials (`200 OK`), wrong password (`401`), non-existent email (`401`)
- Malformed JSON payload handling (`400 Invalid JSON payload`), invalid Bearer token (`401`), unknown route (`404 JSON`)

### Events (`tests/events.test.ts`)
- Unauthenticated access blocked (`401 Unauthorized`)
- Admin-only creation, update, and deletion (`403 Forbidden` for regular users)
- Unique `eventCode` enforcement on create & update (`409 Conflict`), while allowing an event to retain its own code on update
- Input validation for negative price, fractional/negative seats, empty update body, and non-existent event IDs (`404`)
- Upcoming events filter (past events excluded, sorted ascending by `dateTime`)
- Case-insensitive multi-criteria search (`name`, `venue`, `category`, `startDate`/`endDate` including `YYYY-MM-DD` end-of-day, `minPrice`/`maxPrice`), empty query param tolerance, and inverted range rejection (`400`)

### Bookings (`tests/bookings.test.ts`)
- Atomic ticket booking with `totalPrice` snapshot (`ticketPrice * tickets`) and `seatsAvailable` decrement
- Price snapshot preserved even if event `ticketPrice` is later updated
- Rejects non-whole or `< 1` ticket counts and over-booking (`tickets > seatsAvailable`) without mutating inventory
- Rejects booking past events
- Concurrent booking race test (`Promise.all`): prevents overselling seats
- Admin-only `add-seats` endpoint
- User-scoped `GET /api/bookings/me`
- Owner-only cancellation before event start (blocks even admins from cancelling another user's booking), restores seats, blocks double-cancel, and handles concurrent double-cancel races atomically

### Service Unit Tests (`tests/services.unit.test.ts`)
- Pure unit tests for `EventService` and `BookingService` using in-memory fake repositories (verifying SOLID DIP/LSP)

### Frontend (`frontend/tests/`)
- `EventCard`: renders event details and disables `Book` when sold out or started
- `BookingModal`: computes live total price, submits valid ticket counts, and validates invalid/excess ticket counts inline
- `SearchFilterBar`: submits filter criteria and resets cleanly
- `MyBookingsPage`: displays bookings and renders `Cancel Booking` only for confirmed upcoming events
