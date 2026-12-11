# Test Report — Event Ticket Booking System

## Summary

| Suite | Test Files | Total Tests | Passed | Failed |
| --- | --- | --- | --- | --- |
| Backend (`vitest run --coverage`) | 3 (`auth.test.ts`, `events.test.ts`, `bookings.test.ts`) | 22 | 22 | 0 |
| Frontend (`vitest run`) | 2 (`EventCard.test.tsx`, `BookingModal.test.tsx`) | 4 | 4 | 0 |
| **Total** | **5** | **26** | **26** | **0** |

## Backend Coverage (`v8`)

- **All files:** 91.05% Statements | 74.02% Branches | 98.46% Functions | 91.05% Lines
- `src/errors/AppError.ts`: 100% Statements
- `src/routes/*`: 100% Statements
- `src/validators/*`: 100% Statements
- `src/services/AuthService.ts`: 100% Statements
- `src/services/EventService.ts`: 94.59% Statements
- `src/services/BookingService.ts`: 81.57% Statements
- `src/repositories/prisma/*`: 95.15% Statements

## Covered Scenarios

### Auth (`tests/auth.test.ts`)
- User registration with bcrypt password hashing & JWT issuance (omits `passwordHash`)
- Duplicate email rejection (`409 Conflict`)
- Input validation errors (`400 Bad Request`)
- Login with valid credentials (`200 OK`), wrong password (`401`), non-existent email (`401`)

### Events (`tests/events.test.ts`)
- Unauthenticated access blocked (`401 Unauthorized`)
- Admin-only creation, update, and deletion (`403 Forbidden` for regular users)
- Unique `eventCode` enforcement on create & update (`409 Conflict`)
- Upcoming events filter (past events excluded, sorted ascending by `dateTime`)
- Multi-criteria search (`name`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice`)

### Bookings (`tests/bookings.test.ts`)
- Atomic ticket booking with `totalPrice` snapshot (`ticketPrice * tickets`) and `seatsAvailable` decrement
- Rejects non-whole or `< 1` ticket counts without mutating inventory
- Rejects over-booking (`tickets > seatsAvailable`) without mutating inventory
- Rejects booking past events
- Admin-only `add-seats` endpoint
- User-scoped `GET /api/bookings/me`
- Owner-only cancellation before event start, seat restoration, and double-cancellation prevention

### Frontend (`tests/EventCard.test.tsx`, `tests/BookingModal.test.tsx`)
- `EventCard` renders details and disables `Book` when sold out or started
- `BookingModal` computes live total price and submits selected ticket count
