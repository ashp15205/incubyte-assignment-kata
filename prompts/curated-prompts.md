# Curated AI Collaboration Prompts — Kata · काता

This log highlights the key architectural, product-ideation, edge-case, UI/UX, and TDD prompts used while building **Kata · काता — Event Ticket Booking System**.

---

## 1. Architecture, SOLID Principles & TDD Setup

> **Prompt:**
> Design the backend using strict SOLID principles and clean layering (`routes -> controllers -> services -> repositories -> Prisma`). Define repository interfaces (`IUserRepository`, `IEventRepository`, `IBookingRepository`) injected via constructors into services so business logic stays decoupled from Prisma. Follow a strict Red-Green-Refactor TDD workflow: write failing Supertest integration tests first before implementing services and repositories.

**Outcome:**
- Separated HTTP transport (`controllers`), validation (`validators/` with Zod), business rules (`services/`), and persistence (`repositories/prisma/`).
- Built a custom `AppError` hierarchy (`ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`, `RateLimitError`) so new domain errors extend cleanly without modifying `errorHandler`.

---

## 2. Resolving Ambiguities, Concurrency & Anti-Scalping Edge Cases

> **Prompt:**
> Audit the booking and search flows for production edge cases:
> 1. What happens if two users try to book the last remaining seats concurrently?
> 2. How do we prevent a single attendee from scalping or hoarding tickets across multiple bookings?
> 3. Should an Admin/Organizer also book their own shows in the UI, or should Organizer and Attendee flows be cleanly separated?
> 4. What happens with blank search query params, date-only `endDate` filters, inverted date ranges, case-insensitive `eventCode` duplicates, and malformed JSON bodies?

**Outcome:**
- **Atomic Seat Guard:** `PrismaBookingRepository.createBookingAtomic` runs inside `prisma.$transaction` with conditional `updateMany({ where: { id, seatsAvailable: { gte: numTickets } } })` so concurrent requests never oversell.
- **Anti-Scalping Cap (`MAX_TICKETS_PER_USER_PER_EVENT=4`):** Enforced atomically inside the same transaction across cumulative confirmed bookings, restoring allowance automatically upon cancellation.
- **Role Separation:** Admins see an **Organizer View** on event cards directing them to `/admin` rather than attendee checkout.
- **Search & Input Hardening:** Case-insensitive uppercase normalization for `eventCode`, `YYYY-MM-DD` `endDate` boundary expansion to `23:59:59.999Z`, `400` on inverted date ranges, and structured `400` JSON syntax error handling.

---

## 3. Product Ideation & UI/UX Craft

> **Prompt:**
> Elevate the frontend into an editorial developer-craft ticketing platform named **Kata · काता**:
> - Add a dedicated **Homepage (`/`)** with an interactive floating M-Ticket showcase featuring a live scannable QR code.
> - Use a crisp **Electric Cobalt (`#2563EB`), Pure White, and Jet Black** palette with dot-matrix grid rails, `Space Grotesk`, `DM Sans`, `Space Mono`, and `Noto Sans Devanagari`.
> - Upgrade **My Bookings** so each confirmed booking opens a dedicated **M-Ticket Pass Modal** with pass ID, event metadata, and a real scannable QR code (`qrcode.react`).
> - Add explicit confirmation modals with impact previews before **Booking Cancellation**, **Admin Seat Allocation (`+10` / `+25` / custom)**, and **Event Deletion**.
> - Ensure every form input has explicit accessible labels, city & category quick-filter chips, and clean 1-click demo credentials (`user1@test.com` / `admin1@test.com`).

**Outcome:**
- Built `TicketShowcase`, `TicketPassModal`, `BookingModal`, `SearchFilterBar`, `EventsDashboard`, `MyBookingsPage`, `AdminPage`, and `AuthPage` with consistent high-contrast accessibility and interactive confirmation flows.

---

## 4. Comprehensive Testing & CI Verification

> **Prompt:**
> Write thorough automated tests covering all happy paths, validation errors, authorization boundaries, concurrent booking race conditions, cumulative 4-ticket cap enforcement, and frontend React Testing Library interactions (booking modal calculations, cancellation confirmation, M-Ticket QR modal, and admin seat/delete confirmation modals). Verify with `npm test`, `npm run lint`, and `npm run build`.

**Outcome:**
- **Backend:** 35 passing Vitest + Supertest integration tests across 4 suites (`auth`, `events`, `bookings`, `edge-cases`).
- **Frontend:** 13 passing Vitest + React Testing Library tests across 6 suites (`HomePage`, `EventCard`, `BookingModal`, `SearchFilterBar`, `MyBookingsPage`, `AdminPage`).
- **CI:** Configured `.github/workflows/ci.yml` to run typechecking, all 48 tests, and production builds on every push/PR.
