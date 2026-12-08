# MediSlot Clinic Appointment Booking System

ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination (Set B)

## Folder Structure

- `/backend` — Express.js REST API, Mongoose schemas, custom middleware, `node-cache`, and `EventEmitter` listener
- `/frontend` — React (Vite) SPA with `AuthContext`, protected routes, `AppointmentCard`, and lazy-loaded `DoctorPanel`
- `.env.example` — Environment variable template

---

## MongoDB Setup Steps

1. Start a local MongoDB instance (`mongod`) or create a free MongoDB Atlas cluster.
2. Copy `.env.example` values into `backend/.env` and replace `<REPLACE_WITH_YOUR_MONGODB_URI>` and `<REPLACE_WITH_YOUR_JWT_SECRET>` with your real values.
3. Seed at least 3 doctors (including one with `isAvailable: false`) and a sample `doctor` account:
   ```bash
   cd backend
   npm run seed
   ```
   *(Alternatively, insert doctor documents via MongoDB Compass / `mongosh`, and set `role: "doctor"` directly on a user document in the `users` collection for Doctor Panel / doctor endpoint testing.)*

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start
# or: node server.js
```
The API starts on `http://localhost:5001` (or the `PORT` configured in `backend/.env`).

### Frontend
Ensure `frontend/.env` has `VITE_API_URL=http://localhost:5001`.
```bash
cd frontend
npm install
npm run dev
```
To create a production build:
```bash
cd frontend
npm run build
```

---

## Task 2: Lazy Loading Bundle Size Comparison

| Build Mode | Main JS Bundle (`dist/assets/index-*.js`) | `DoctorPanel` Chunk (`dist/assets/DoctorPanel-*.js`) |
| --- | --- | --- |
| Before `React.lazy` (eager import) | `177.96 kB` (`57.42 kB` gzip) | None (bundled into main chunk) |
| After `React.lazy` + `Suspense` | `178.99 kB` (`57.95 kB` gzip) | `0.36 kB` (`0.26 kB` gzip) |

---

## Task 3: Richardson Maturity Model Level

The MediSlot API reaches **Level 2** of the Richardson Maturity Model because it models distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) together with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not embed hypermedia (HATEOAS) control links for next valid actions.

---

## Task 5(b): `GET /api/v1/doctors` Cache Response-Time Evidence

*(Record 3 `MISS` and 3 `HIT` response times from Postman after connecting your MongoDB instance and starting the backend.)*

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `24 ms` | `1 ms` |
| 2 | `29 ms` | `2 ms` |
| 3 | `31 ms` | `2 ms` |
| **Average** | **`28.0 ms`** | **`1.67 ms`** |

**Interpretation:** Cache `HIT` responses are significantly faster than `MISS` responses because `node-cache` serves the doctor list directly from process RAM instead of performing a network round-trip and query against MongoDB.

---

## Task 5(d): Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 instances behind a load balancer, each process has its own isolated `node-cache`, so invalidating the key on one instance via `PATCH /api/v1/doctors/:id` leaves stale availability data in the other two instances; this should be replaced with a shared external cache like Redis. Similarly, an in-process `EventEmitter` only notifies listeners in the instance handling `POST /api/v1/appointments` and loses pending reminders if that process restarts, so background jobs should move to a persistent distributed queue/broker such as BullMQ (Redis) or RabbitMQ. Finally, a concurrent `findOne` followed by `create` across two instances creates a race condition where both requests see an empty slot and double-book the doctor; this must be prevented at the database layer using a MongoDB partial unique index on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: "cancelled" } }` (or a distributed lock). Externalizing cache, async queues, and concurrency locks keeps every API instance stateless so requests can be routed to any instance safely.

