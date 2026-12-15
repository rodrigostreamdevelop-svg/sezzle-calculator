# Prompt

Consolidated version of the instructions I gave Claude (Anthropic) to build this project.

---

I need to build a full-stack calculator as a technical assignment. Act as a senior engineer and
build it with me step by step, explaining the reason behind every decision so I can understand and
defend it.

**Stack (required)**

- Frontend: React with TypeScript, created with Vite.
- Backend: a REST microservice in Go, using only the standard library (`net/http`) for HTTP.
- The frontend must consume the backend API. It must not perform the calculations itself: the
  backend is the single source of truth.

**Functionality**

- Operations: addition, subtraction, multiplication and division.
- Results must be exact. This is for a financial/accounting context, so do not use floating point:
  use a decimal library (`shopspring/decimal`) and send numbers as strings in JSON so no precision
  is lost on the way.

**Backend**

- Separate the code in layers: pure calculation logic with no HTTP (`internal/calculator`), HTTP
  handlers (`internal/api`) and the entry point (`cmd/server`).
- Expose a single versioned endpoint: `POST /api/v1/calculate` with
  `{"operation": "...", "a": "...", "b": "..."}`, returning `{"result": "..."}`.
- Validate all input and handle edge cases: division by zero, invalid or missing numbers, unknown
  operations, malformed JSON and unknown fields. Return errors as JSON (`{"error": "..."}`) with
  the right HTTP status code (`400` for client errors, `405` for wrong methods, `500` only for
  unexpected errors).

**Frontend**

- An intuitive interface: two number fields, a selector for the operation and a button to
  calculate, showing the result or a clear error message.
- Validate input on the client too, for instant feedback, without replacing backend validation.
- Responsive design that works on mobile, and accessible (labels, keyboard navigation, screen
  reader announcements).
- A clean, intentional look that does not feel AI-generated: Lucide icons, a restrained palette,
  no gradients.
- Keep responsibilities separate: one API client file, a custom hook for state and behavior, pure
  validation functions, and presentational components.

**Quality**

- Clean, readable and idiomatic code in both layers.
- Unit tests covering the key functionality in both layers, with a coverage report: Go's `testing`
  package (table-driven tests, `httptest` for handlers) and Vitest with Testing Library for the
  frontend.
- Small commits with clear Conventional Commits messages.

**Documentation**

- A README with setup instructions, how to run the frontend and the backend, API usage with
  `curl` examples, and the design decisions and assumptions.

**Constraints**

- Time box: 2 to 4 hours. Prioritize correctness, clarity and maintainability over extra features.
- Docker is optional: skip it unless it is really necessary.
- The solution must be uploaded to a public Git repository.
