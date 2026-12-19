# Pastebin Lite

A small Pastebin-like app. Users store a piece of text, get a shareable link,
and view the text through that link. A paste can optionally expire after a
number of seconds, after a number of views, or whichever comes first.

Built with Next.js (App Router, TypeScript), Postgres, and shadcn/ui on Tailwind CSS.

## Run locally

Requirements: Node.js 20+ and a Postgres database (local, or a free Neon one).

```bash
npm install
cp .env.example .env           # then set DATABASE_URL
npm run db:migrate             # creates the pastes table
npm run dev                    # http://localhost:3000
npm test                       # unit tests, no database needed
```

For a local Postgres, create the database first with `createdb pastebin` and
use `DATABASE_URL=postgres://localhost:5432/pastebin`.

### Environment variables

| Name           | Purpose                                                                 |
| -------------- | ----------------------------------------------------------------------- |
| `DATABASE_URL` | Postgres connection string. On Neon, use the pooled (`-pooler`) string. |
| `TEST_MODE`    | Set to `1` to let the `x-test-now-ms` header act as the current time.   |

## Routes

| Method | Path              | Behaviour                                                         |
| ------ | ----------------- | ----------------------------------------------------------------- |
| GET    | `/api/healthz`    | `200 {"ok":true}` when the database is reachable, otherwise `503` |
| POST   | `/api/pastes`     | Creates a paste, returns `201 {"id","url"}`                       |
| GET    | `/api/pastes/:id` | Returns the paste as JSON and counts one view                     |
| GET    | `/p/:id`          | HTML page showing the paste                                       |
| GET    | `/`               | Form for creating a paste                                         |

Create request body:

```json
{ "content": "hello", "ttl_seconds": 60, "max_views": 5 }
```

`content` must be a non-empty string. `ttl_seconds` and `max_views` are
optional integers of at least 1. Invalid input returns `400` with
`{"error": "..."}`.

Fetch response:

```json
{ "content": "hello", "remaining_views": 4, "expires_at": "2026-01-01T00:01:00.000Z" }
```

`remaining_views` is `null` for unlimited pastes and `expires_at` is `null`
when there is no time limit. A paste that is missing, expired, or out of views
returns `404` on both the API and the HTML page.

## Persistence layer

Postgres, with a single `pastes` table (see `db/schema.sql`). It was chosen
because the app runs on serverless functions, which share no memory between
requests, and because one SQL statement can check a paste's limits and count a
view atomically. The standard `pg` driver is used so the same code runs against
local Postgres and Neon.

## Design decisions

- **Atomic view counting.** Fetching a paste is one
  `UPDATE ... SET view_count = view_count + 1 WHERE <still available> RETURNING ...`.
  The check and the increment cannot be separated, so concurrent requests can
  never serve a paste more times than `max_views` allows.
- **Application-supplied time.** Expiry is compared against a timestamp passed
  in from `lib/time.ts`, never the database's `now()`. That is what makes
  `TEST_MODE` and the `x-test-now-ms` header work.
- **HTML views are not counted.** Only `GET /api/pastes/:id` consumes a view.
  The `/p/:id` page checks the same availability rules without incrementing.
- **Safe rendering.** Paste content is rendered as escaped text inside `<pre>`,
  so pasted HTML or scripts are displayed, not executed.
- **No hardcoded hosts.** The `url` in the create response is built from the
  request's own host headers.
- **Partial prerendering is off.** With it on, `/p/:id` would start streaming
  with status 200 before the lookup, and could not return a real 404.

## Code structure

```
app/api/...            route handlers: parse the request, call the service, respond
app/p/[id]/page.tsx    HTML view of a paste
components/            page shell, create form, copy button
components/ui/         shadcn/ui primitives (button, card, input, ...)
lib/paste-validation   untrusted JSON -> typed request, or ValidationError
lib/paste-service      use cases: create, view (counts), preview (does not count)
lib/paste-repository   PasteRepository interface + Postgres implementation
lib/clock              Clock interface, real clock, and per-request test clock
lib/api                shared error-to-response mapping for route handlers
lib/services           composition root that wires the pieces together
tests/                 unit tests with an in-memory repository and fixed clock
```

Each module has one reason to change. The patterns used, and why:

- **Repository.** `PasteService` depends on the `PasteRepository` interface,
  not on Postgres, so the business rules are tested against an in-memory
  implementation.
- **Strategy (Clock).** Expiry logic asks a `Clock` for the time. The real
  clock and the header-pinned test clock are interchangeable, which is how
  `TEST_MODE` works without any `if (testMode)` in the business logic.
- **Dependency injection.** The service receives its repository and ID
  generator through its constructor; `lib/services.ts` is the only file that
  names concrete implementations.
- **Decorator.** `withErrorHandling` wraps each route handler and maps
  `ValidationError` to 400 and `PasteUnavailableError` to 404 in one place,
  so handlers contain only the success path.
- **Singleton.** One Postgres connection pool per server instance
  (`lib/db.ts`).

## Deploying (Vercel + Neon)

1. Create a Neon project and copy its pooled connection string.
2. Run `DATABASE_URL=<that string> node scripts/migrate.mjs` once.
3. Import the project into Vercel and set `DATABASE_URL` (and `TEST_MODE=1` if
   the automated tests need deterministic time).
