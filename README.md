# EventHive API

A modular REST API for an event and ticket booking platform. Organizers create and manage events, and users browse events, book tickets with live seat inventory, and manage their own bookings.

Built with Express 5, TypeScript (strict mode) and PostgreSQL using raw parameterized SQL through the native `pg` driver (no ORM).

## Links

| | |
|---|---|
| Live API | https://event-booking-api-1cxz.onrender.com |
| GitHub | https://github.com/sabidsoft/event-booking-api |
| Interview Video | https://drive.google.com/file/d/1GxMhfIzk58BfaDrPjWkCyRBvc7dC28_c/view?usp=sharing |

> The live API runs on Render's free plan. After 15 minutes of inactivity the server sleeps, so the first request may take 30 to 60 seconds.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js 24 | Runtime |
| TypeScript | Strict mode, ES modules |
| Express 5 | HTTP server and routing |
| PostgreSQL (Neon) | Database |
| pg | Native driver with connection pooling |
| Zod | Request and environment validation |
| bcrypt | Password hashing (10 salt rounds) |
| jsonwebtoken | JWT authentication |

## Features

- Feature based, layered architecture: route, controller, service, repository
- Parameterized SQL for every query to prevent SQL injection
- JWT authentication with role based access control (attendee, organizer)
- Booking and cancellation run inside database transactions with row level locks (`SELECT ... FOR UPDATE`), so seats can never be oversold
- Exact money calculation using PostgreSQL `NUMERIC`
- Data integrity enforced in the database with `CHECK`, `UNIQUE`, `NOT NULL` and foreign key constraints
- Centralized error handling with a custom `AppError` class
- Environment variables validated at startup (fail fast)

## Project Structure

```
src/
├── app.ts                     Express app, routes and error handling
├── server.ts                  Startup: database check, then listen
├── config/
│   ├── env.ts                 Environment validation with Zod
│   └── db.ts                  PostgreSQL connection pool
├── db/
│   ├── schema.sql             Tables, constraints and indexes
│   └── migrate.ts             Runs schema.sql against the database
├── middleware/
│   ├── auth.middleware.ts     JWT verification and role check
│   ├── validate.middleware.ts Zod validation for body and params
│   └── error.middleware.ts    Centralized error handler
├── types/
│   └── express.d.ts           Adds req.user to Express Request
├── utils/
│   ├── AppError.ts
│   ├── jwt.ts
│   ├── sendResponse.ts
│   ├── validation.ts
│   └── withTransaction.ts
└── modules/
    ├── auth/                  route, controller, service, repository, validation
    ├── event/
    └── booking/
```

## Getting Started

### Prerequisites

- Node.js 24
- A PostgreSQL database (for example a free Neon project)

### Installation

```bash
git clone https://github.com/sabidsoft/event-booking-api.git
cd event-booking-api
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@host/database?sslmode=verify-full
JWT_SECRET=replace_with_a_long_random_secret_of_at_least_32_characters
JWT_EXPIRES_IN=7d
```

| Variable | Description |
|---|---|
| `PORT` | Server port (default 5000) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign tokens, at least 32 characters |
| `JWT_EXPIRES_IN` | Token lifetime, for example `7d` |

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Database Setup

Creates all tables, constraints and indexes. Safe to run more than once.

```bash
npm run db:migrate
```

### Run

```bash
npm run dev        # development with watch mode
npm run build      # compile TypeScript to dist/
npm start          # run the compiled build
npm run typecheck  # type check without emitting files
```

## Authentication

Protected endpoints expect a JWT in the `Authorization` header. Both formats are accepted:

```
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

The token payload is `{ "id": <user id>, "role": "<role>" }`.

| Situation | Status |
|---|---|
| Missing, malformed, expired or invalid token | 401 |
| Valid token but wrong role | 403 |

For endpoints with an `:id`, the resource is checked first (404), then ownership (403).

## API Endpoints

Base URL: `/api/v1`

| # | Method | Endpoint | Access |
|---|---|---|---|
| 1 | POST | `/auth/signup` | Public |
| 2 | POST | `/auth/login` | Public |
| 3 | POST | `/events` | Organizer |
| 4 | GET | `/events` | Public |
| 5 | GET | `/events/:id` | Public |
| 6 | PATCH | `/events/:id` | Event owner |
| 7 | DELETE | `/events/:id` | Event owner |
| 8 | POST | `/bookings` | Attendee or organizer |
| 9 | GET | `/bookings` | Any authenticated user |
| 10 | PATCH | `/bookings/:id/cancel` | Booking owner |

### 1. User Registration

`POST /api/v1/auth/signup`

`role` is optional and defaults to `attendee`. Only `attendee` and `organizer` are accepted.

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

**201 Created**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: 400 validation failure, 409 email already registered

### 2. User Login

`POST /api/v1/auth/login`

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**200 OK**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Errors: 400 validation failure, 401 invalid email or password

### 3. Create Event

`POST /api/v1/events` (organizer only)

`organizer_id` is taken from the token. `available_seats` starts equal to `total_seats`.

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**201 Created**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: 400 validation failure, 401 missing or invalid token, 403 caller is not an organizer

### 4. Get All Events

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript`

`search` is an optional case insensitive partial match on title or description. Results are ordered newest first. An empty result returns 200 with `"data": []`.

**200 OK**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

### 5. Get Single Event

`GET /api/v1/events/:id`

**200 OK**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: 400 invalid id, 404 event not found

### 6. Update Event

`PATCH /api/v1/events/:id` (event owner only)

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`. At least one is required, and only the fields sent are changed.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Seat adjustment: when `total_seats` changes, `available_seats = new_total_seats - confirmed tickets sold`. If that would be negative the request is rejected with 400. Changing `price` affects only future bookings.

**200 OK**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

Errors: 400 validation failure, empty body or total_seats below tickets sold, 401, 403 not the owner, 404 event not found

### 7. Delete Event

`DELETE /api/v1/events/:id` (event owner only)

Events with confirmed bookings cannot be deleted. Cancelled bookings are removed together with the event.

**200 OK**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Errors: 400 event has confirmed bookings, 401, 403 not the owner, 404 event not found

### 8. Book Event Tickets

`POST /api/v1/bookings` (attendee or organizer)

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Rules, checked in order: event exists (404), organizers cannot book their own events (403), event must not have passed (400), enough seats available (400). `total_price = event.price * tickets_booked`.

**201 Created**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Errors: 400 validation failure, insufficient seats or event already passed, 401, 403 organizer booking own event, 404 event not found

### 9. Get User Bookings

`GET /api/v1/bookings` (any authenticated user)

Returns only the caller's bookings, newest first. An empty list returns 200 with `"data": []`.

**200 OK**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

Errors: 401 missing or invalid token

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` (booking owner only)

Rules, checked in order: booking exists (404), belongs to the caller (403), not already cancelled (409), event has not started (400). The tickets are returned to the event's available seats.

**200 OK**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

Errors: 400 invalid id or event already passed, 401, 403 booking belongs to another user, 404 booking not found, 409 already cancelled

## Error Response Format

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

Business rule errors return a clear `message` without the `errors` array. Stack traces and raw SQL errors are never exposed.

| Status | Meaning |
|---|---|
| 200 | Successful GET, PATCH or DELETE |
| 201 | Resource created |
| 400 | Validation failure or business rule violation |
| 401 | Missing, expired or invalid token |
| 403 | Insufficient permission or not the owner |
| 404 | Resource not found |
| 409 | Duplicate email or conflicting state |
| 500 | Unexpected server error |

## Author

MD. SABID HASAN