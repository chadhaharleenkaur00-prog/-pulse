# Pulse --- Implementation Notes

## Design decisions

### Server-authoritative billing

The backend owns wallet balances, call duration, billed minutes, and
transaction records. The mobile client requests call start, heartbeat,
and call end operations, then displays the values returned by the API.
The client-side elapsed timer is only a display aid; it is not used to
calculate charges.

### Money representation

Wallet values are stored as integer paise to avoid floating-point
rounding errors. ₹1 is represented as 100 paise.

### Billing policy

The first started minute is debited when a call starts. Additional
started minutes are debited during heartbeat processing. A 61-second
call therefore costs ₹2. Repeated heartbeats within the same billed
minute must not charge that minute twice.

If the wallet cannot cover the next required minute, the backend ends
the call without allowing the balance to become negative.

### Mock integrations

OTP delivery is mocked; no real SMS provider is integrated. The listener
is seeded as Asha and calls do not use a real audio/WebRTC provider. The
project focuses on the wallet and call-billing workflow.

### Database

SQLite with better-sqlite3 is used for this prototype. The wallet
transaction table uses the `created_at` timestamp column. The seeded
caller is `+910000000001`; the seeded listener is `+910000000002`
(Asha).

### Client pagination

The wallet activity screen displays five transactions per page.
Pagination currently happens on the client after fetching the
transaction list; the API itself is not paginated.

## AI assistance and manual correction

AI assistance was used during implementation and debugging. One issue
identified and corrected during manual debugging was a mismatch between
the wallet transaction query and the SQLite schema: the query used
`timestamp`, while the actual table column was `created_at`. The query
was corrected to use `created_at`.

## Known limitations and final checks

-   Audio transport is mocked; there is no real-time audio connection.
-   OTP delivery is mocked and intended for development/demo use.
-   The mobile client is currently an Expo Web app.
-   The frontend must use the deployed backend URL, not `localhost`.
-   SQLite needs persistent hosted storage or migration to a managed
    database for reliable deployed data.
-   Confirm the automated tests cover duplicate heartbeats in one billed
    minute and auto-ending at insufficient balance, and run them before
    submission.
