# Pulse

Pulse is a prototype paid audio-call application. Callers use wallet
credits to talk to a seeded listener. Audio transport is mocked; this
project focuses on authentication, wallet management, call lifecycle,
and server-authoritative billing.

## Tech stack

-   Mobile: React Native, Expo, TypeScript (Expo Web)
-   Backend: Node.js, Express, TypeScript
-   Database: SQLite with better-sqlite3
-   Authentication: Mock OTP login and JWT
-   Tests: Jest and Supertest (confirm the test files are present and
    passing before submission)

## Run locally

### Backend

``` bash
cd backend
npm install
```

Create `backend/.env`:

``` env
PORT=5000
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

Run the API:

``` bash
npm run dev
```

The API runs at `http://localhost:5000`. For a production build:

``` bash
npm run build
npm start
```

If the database has not yet been seeded, run:

``` bash
npx tsx src/database/seed.ts
```

The seed script uses `INSERT OR IGNORE`; it should not reset an existing
wallet balance.

### Expo Web client

Open a second terminal:

``` bash
cd mobile
npm install
npx expo start --web
```

Open the local URL printed by Expo. The client currently uses
`http://localhost:5000` in `mobile/src/services/api.ts`. Before
deploying the frontend, change this to the deployed backend URL and
redeploy the frontend.

## Demo accounts

  Role       Phone number      Details
  ---------- ----------------- ------------------------------------------
  Caller     `+910000000001`   Seeded caller; initial wallet balance ₹0
  Listener   `+910000000002`   Seeded listener named Asha

OTP delivery is mocked. No real SMS is sent. The development OTP is
exposed/logged according to the backend's development configuration.

To demonstrate a call: 1. Log in as the seeded caller. 2. Add wallet
funds using the mock top-up feature (for example, ₹5). 3. Start a call
with Asha. 4. Observe the balance returned by the backend during
heartbeats. 5. End the call manually, or allow it to end when the wallet
cannot cover the next billed minute.

## API routes

Wallet and call routes require `Authorization: Bearer <token>`.

  Method   Route                    Purpose
  -------- ------------------------ ---------------------------------
  POST     `/auth/otp/request`      Request a mock OTP
  POST     `/auth/otp/verify`       Verify OTP and receive a JWT
  GET      `/wallet`                Read wallet balance
  POST     `/wallet/topups`         Add mock wallet funds
  GET      `/wallet/transactions`   Read wallet transaction history
  POST     `/calls`                 Start a call
  POST     `/calls/:id/heartbeat`   Process a billing heartbeat
  POST     `/calls/:id/end`         End an active call
  GET      `/calls/history`         Read call history

## Billing rules

-   The backend is the source of truth for wallet balance, call
    duration, and billing.
-   The client displays server-returned values and does not calculate
    charges.
-   The first started minute is charged when the call starts.
-   Further started minutes are charged during heartbeat processing
    (approximately every 15 seconds).
-   Billing is ₹1 per started minute. A 61-second call costs ₹2.
-   Repeated heartbeats in the same billed minute must not charge that
    minute twice.
-   If the wallet cannot cover the next required minute, the backend
    ends the call without allowing a negative balance.
-   Money is stored as integer paise (₹1 = 100 paise).

## Tests

From `backend/`, run:

``` bash
npm test
```

The assessment's two critical cases are duplicate heartbeats within the
same billed minute and automatic call termination at insufficient
balance. Confirm both automated tests are present and passing before
submission.

## Deployment

The Expo Web frontend and Express API are deployed separately. The
frontend must call the deployed API URL, not `localhost`.

The backend uses SQLite. Configure persistent storage for the SQLite
database or migrate to a managed persistent database before relying on
hosted data across restarts or redeployments. An ephemeral filesystem
can cause wallet and call data to disappear.

See [NOTES.md](./NOTES.md) for implementation decisions and the
AI-assisted development note.
