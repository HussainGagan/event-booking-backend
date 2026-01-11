# Event Booking System

A backend API for an event booking platform with queue-based concurrency handling.

## System Architecture

![System Diagram](./system-diagram.png)

## Design Decisions

### 1. Queue-Based Booking System

**Problem:** Multiple customers booking the last few tickets simultaneously can cause race conditions and overselling.

**Solution:** Dual-layer protection:

- **BullMQ Queue** - Processes booking requests one-at-a-time per event
- **Atomic SQL Decrement** - Database-level safety: only decrements if sufficient tickets exist

```sql
UPDATE events
SET available_tickets = available_tickets - $quantity
WHERE id = $eventId AND available_tickets >= $quantity
```

**Why this approach?**

- Queue ensures orderly processing (no race at application level)
- Atomic SQL ensures DB-level safety (even if queue has issues)
- Returns `202 Accepted` with job ID for async feedback

### 2. Background Tasks (BullMQ + Redis)

| Queue                   | Trigger                | Action                            |
| ----------------------- | ---------------------- | --------------------------------- |
| `booking-requests`      | Customer books tickets | Atomic decrement + create booking |
| `booking-confirmations` | Booking confirmed      | Log email notification            |
| `event-notifications`   | Event updated          | Notify all booked customers       |

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express
- **Database:** PostgreSQL + Drizzle ORM
- **Queue:** BullMQ + Redis
- **Auth:** JWT + bcrypt

## API Endpoints

### Auth

| Method | Endpoint                | Access        |
| ------ | ----------------------- | ------------- |
| POST   | `/api/v1/auth/register` | Public        |
| POST   | `/api/v1/auth/login`    | Public        |
| GET    | `/api/v1/auth/me`       | Authenticated |

### Events

| Method | Endpoint             | Access            |
| ------ | -------------------- | ----------------- |
| GET    | `/api/v1/events`     | Public            |
| GET    | `/api/v1/events/:id` | Public            |
| POST   | `/api/v1/events`     | Organizer         |
| PUT    | `/api/v1/events/:id` | Organizer (owner) |
| DELETE | `/api/v1/events/:id` | Organizer (owner) |

### Bookings

| Method | Endpoint               | Access   |
| ------ | ---------------------- | -------- |
| POST   | `/api/v1/bookings`     | Customer |
| GET    | `/api/v1/bookings`     | Customer |
| GET    | `/api/v1/bookings/:id` | Customer |

## Setup

```bash
# Install dependencies
pnpm install

# Setup environment
cp .env.example .env
# Edit .env with your DATABASE_URL and REDIS_SERVER_URL

# Run migrations
pnpm db:generate
pnpm db:migrate

# Seed test data
pnpm db:seed

# Start server
pnpm dev
```

## Test Credentials

After seeding:

- **Organizer:** `organizer@test.com` / `password123`

## Project Structure

```
src/
├── config/           # Environment config, logger, Redis
├── controllers/      # Request handlers
├── db/               # Drizzle schema, connection, seed
├── middlewares/      # Auth, error handling, correlation ID
├── queues/           # BullMQ queues and workers
├── routers/          # Express routers
├── services/         # Business logic
├── utils/            # Helpers, error classes
└── validators/       # Zod schemas
```
