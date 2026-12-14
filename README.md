# Sezzle Calculator

> [Leer en español](README.es.md)

A full-stack calculator: a **React + TypeScript** frontend talking to a **Go** REST API.
The backend is the single source of truth for every calculation and uses exact decimal
arithmetic, so `0.1 + 0.2` is `0.3`, not `0.30000000000000004`.

## Features

- Addition, subtraction, multiplication and division
- Exact decimal arithmetic ([shopspring/decimal](https://github.com/shopspring/decimal))
- Validation and error handling in both layers (invalid numbers, missing fields, division by zero)
- JSON responses with consistent error format
- Responsive, accessible UI (keyboard navigation, screen-reader announcements)
- Unit tests with coverage reports for backend and frontend

## Project structure

```
.
├── backend/                    Go REST API
│   ├── cmd/server/             Entry point: starts the HTTP server
│   └── internal/
│       ├── calculator/         Pure calculation logic (no HTTP, no JSON)
│       └── api/                HTTP handlers: JSON in, JSON out
└── frontend/                   React + TypeScript (Vite)
    └── src/
        ├── api/client.ts       The only file that knows the backend exists
        ├── lib/validation.ts   Pure client-side validation
        ├── hooks/useCalculator.ts  State and behaviour of the screen
        └── components/         Presentational components
```

## Requirements

- Go 1.27+
- Node.js 22+ and npm

## Running locally

Start the backend and the frontend in **two terminals**.

**1. Backend** (runs on http://localhost:8080):

```bash
cd backend
go run ./cmd/server
```

The port can be changed with the `PORT` environment variable.

**2. Frontend** (runs on http://localhost:5173):

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. In development, Vite forwards every `/api` request to the
backend, so there is no CORS configuration to manage.

## Running the tests

**Backend:**

```bash
cd backend
go test ./... -cover
```

For an HTML coverage report:

```bash
go test ./... -coverprofile=coverage.out
go tool cover -html=coverage.out
```

**Frontend:**

```bash
cd frontend
npm test            # run once
npm run coverage    # run with coverage; HTML report in frontend/coverage/index.html
```

| Layer    | Package / folder        | Coverage |
| -------- | ----------------------- | -------- |
| Backend  | `internal/calculator`   | 100%     |
| Backend  | `internal/api`          | 94.6%    |
| Frontend | all logic and components | 100%    |

`cmd/server/main.go` and `App.tsx` are intentionally not tested: they only wire things together
and contain no logic.

## API

### `POST /api/v1/calculate`

**Request**

```json
{ "operation": "divide", "a": "10", "b": "4" }
```

- `operation`: one of `add`, `subtract`, `multiply`, `divide`
- `a`, `b`: numbers **sent as strings**, so no precision is lost when parsing JSON

**Success — `200 OK`**

```json
{ "result": "2.5" }
```

**Error — `400 Bad Request`**

```json
{ "error": "division by zero is not allowed" }
```

| Situation                         | Status | `error`                             |
| --------------------------------- | ------ | ----------------------------------- |
| Division by zero                  | 400    | `division by zero is not allowed`   |
| Unknown operation                 | 400    | `unknown operation "modulo"`        |
| Missing number                    | 400    | `field "b" is required`             |
| Not a number                      | 400    | `field "a" must be a valid number`  |
| Malformed JSON or unknown field   | 400    | `invalid JSON body`                 |
| Method other than POST            | 405    | —                                   |

### curl examples

```bash
# 10 / 4 = 2.5
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"divide","a":"10","b":"4"}'

# Exact decimals: 0.1 + 0.2 = 0.3
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"add","a":"0.1","b":"0.2"}'

# Division by zero -> 400
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"divide","a":"10","b":"0"}'
```

> **Windows PowerShell:** PowerShell changes the quotes inside `-d`. The easiest option is to
> save the JSON to a file and send it with `curl.exe ... -d "@body.json"`.

## Design decisions

**The backend is the single source of truth.** The frontend validates input to give instant
feedback, but never calculates. Any other client (mobile app, script) gets exactly the same
results, and the backend validates everything again because it cannot trust its clients.

**Exact decimal arithmetic.** Binary floating point cannot represent values like `0.1`
exactly. For a product in a financial context, a rounding error is a real bug, so the backend
uses `shopspring/decimal`. Numbers travel as JSON strings because JavaScript would otherwise
parse them as floating point before they ever reach the server. Non-terminating divisions
(e.g. `10 / 3`) are cut at 16 decimal places, the library's default.

**Layered backend.** `internal/calculator` is pure logic with no HTTP or JSON, which makes it
trivial to test. `internal/api` only translates HTTP to calculator calls and calculator errors
to status codes, using sentinel errors (`ErrDivisionByZero`) with `errors.Is` instead of
comparing strings. `cmd/server` only starts the server.

**Standard library only for HTTP.** Since Go 1.22, `net/http` supports method-based routes
(`"POST /api/v1/calculate"`), which also returns `405` for other methods. A framework would add
a dependency with no benefit for a single endpoint. The handler limits the body size and
rejects unknown JSON fields, and the server sets read/write timeouts.

**One versioned endpoint.** A single `POST /api/v1/calculate` with an `operation` field keeps
the API small. Adding an operation means one new `case` in the calculator. The `v1` prefix
allows breaking changes later without breaking existing clients.

**Same separation in the frontend.** `api/client.ts` talks to the server and checks the shape
of the response at runtime (TypeScript cannot verify data coming from the network).
`lib/validation.ts` holds pure rules, `useCalculator` coordinates, and components only render.

**UI.** A form (two numbers + operation) maps one-to-one to the API and is convenient for
pasting amounts. The visual design is deliberately plain: a paper-and-ink palette with a
single accent, [Lucide](https://lucide.dev) icons, and tabular figures so digits line up like
in a ledger. Inputs use `type="text"` with `inputMode="decimal"`: mobile devices show a numeric
keyboard, but the browser does not reformat values the way `type="number"` can.

**Testing.** Go tests are table-driven; HTTP handlers are tested with `httptest`, without
starting a server. Frontend tests use Vitest (shares Vite's configuration) and Testing Library,
which queries the UI by labels and roles the way a user would, so tests survive visual changes.

**No Docker.** It was optional; I chose to spend the time on tests and documentation instead.

## How I used AI

I built this project with Claude as a pair programmer and tutor. I wanted to understand every
decision, not just get working code, so I asked for explanations at each step and made the
key decisions myself. I wrote the core calculation logic (`internal/calculator`) by hand; for
the rest, the AI generated each part, explained it, and I reviewed, ran and committed it step
by step. The commit history reflects that order.

Main prompts (summarized):

1. "Help me design a calculator with a React + TypeScript frontend and a Go REST backend. I want
   to learn: explain every step and why." → layered architecture, one endpoint, backend as
   the source of truth.
2. "Let's use a decimal library." → `shopspring/decimal`, numbers as JSON strings.
3. "Guide me while I write the `Calculate` function." → I wrote it with a skeleton and hints;
   asked for an explanation when I got stuck.
4. "Write table-driven tests for the calculator."
5. "Create the HTTP layer with only `net/http`, JSON errors and tests."
6. "I don't want Docker unless it's really necessary." → skipped.
7. "Connect the frontend to the API." → Vite proxy and a typed API client.
8. "Create a `useCalculator` hook and validations separate from the components."
9. "I want a UI that doesn't feel AI-generated, with libraries designers use, like Lucide."
10. "Add frontend tests with coverage." → Vitest + Testing Library.
11. "Write the README."
