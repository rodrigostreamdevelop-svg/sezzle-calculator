# AI prompts and decisions

The assignment allows any AI tool and asks to share the prompts used. This file is that record.

- **Tool:** Claude (Anthropic), in one long conversation, as a tutor and pair programmer.
- **When:** December 13–14, 2026, about 4 hours.
- **How I worked:** the AI proposed options and explained the *why* of each one. I made the
  decisions, ran every command, test and commit on my machine, and asked about anything I did not
  understand. The commit history follows that order, one small step per commit.

My prompts were written in Spanish. Each one is quoted as I wrote it (typos included), followed by
an English translation and what came out of it.

## Decisions I made

| Decision | Options I was given | What I chose and why |
| --- | --- | --- |
| Number precision | `float64` with rounding, or a decimal library | **Decimal** (`shopspring/decimal`): the role is in a financial/accounting context, where `0.1 + 0.2 = 0.30000000000000004` is a real bug |
| Way of working | AI writes everything, or I write with guidance | **Mixed:** AI generates and explains each part, I review, run and question it; I type the core logic myself |
| Docker | include it (optional in the brief) or skip it | **Skip it:** I preferred to spend the 2–4 hours on correctness, tests and docs |
| Linter | ESLint or Oxlint | **ESLint:** the standard any reviewer knows |
| UI layout | classic calculator keypad, or a form (two numbers + operation) | **Form:** maps 1:1 to the API, easier to validate and test, fits the time box |
| UI style | — | Plain and intentional, "not AI-looking": Lucide icons, paper-and-ink palette, tabular figures |
| Commit messages | English or Spanish | Spanish descriptions, Conventional Commits prefixes (`feat:`, `test:`, `chore:`…) |
| README language | — | English (for reviewers) plus a Spanish copy (`README.es.md`) for myself |

## Prompts, in order

### 1. Understanding the problem before coding

> "esta es la tarea que debo desarollar: [assignment text] ... Pero antes de comenzar analicemos
> juntos las soluciones arquitectonicas porque necesito entender todo....haz como que tu
> desarrollaras esta tarea pero me vas enseñanado para que sepa como abordar los proyectos futuros"

*"This is the task I must build: [...] But before starting, let's analyze the architectural
options together, because I need to understand everything. Act as if you were building it, but
teach me so I know how to approach future projects."*

**Result:** an architecture proposal: the backend is the single source of truth, the frontend only
validates and displays; Go in layers (`calculator` / `api` / `cmd/server`); one endpoint
`POST /api/v1/calculate` instead of one per operation; Vite + React + TypeScript with an API
client, a hook and presentational components. It raised two open questions: precision and UI style.

### 2. Precision, UI and learning goal

> "SI, usemos un libreria decimal. El UI usemos algo que no se sienta a tan IA, usemos librerias
> como lucyd o algo que usan diseñadores, guiame pasa a paso para comenzar con el proyecto...pero
> por sobre todo necesito aprender...no solo quiero copiar y pegar, quiero saber el porque de todo
> lo que hagamos"

*"Yes, let's use a decimal library. For the UI, let's use something that doesn't feel so AI-made,
libraries like Lucide or what designers use. Guide me step by step... but above all I need to
learn. I don't just want to copy and paste; I want to know the why of everything we do."*

**Result:** `shopspring/decimal`, numbers sent as JSON strings to avoid float conversion in
JavaScript, and a step-by-step plan with an explanation (and discarded alternatives) at each step.

### 3. Scope

> "no me piden docker, asi que no lo implementemos, a no ser que me digas que realmente es necesario"

*"They don't require Docker, so let's not implement it, unless you tell me it's really necessary."*

**Result:** no Docker; the README explains it was a deliberate choice.

### 4. What matters when AI is allowed

> "si ellos piden los prompt que le pase a la IA...sera correcto que yo haga el codigo, si
> enrealidad ellos saben que podria pedir que tu hicieras todo...que es lo realmente importante?"

*"If they ask for the prompts I gave the AI, does it make sense that I write the code, when they
know I could ask you to do everything? What really matters?"*

**Result:** we agreed that what is evaluated is judgment, understanding and final quality. We
switched to a mixed mode: the AI generates and explains each part, I review it, run it, question
it, and type the core logic myself.

### 5. Learning the tooling, one command at a time

Short questions I asked while setting up the project:

- > "y que es chore?" — *"And what is `chore`?"* (Conventional Commits prefixes)
- > "que hace este codigo: go mod init github.com/..." — *"What does `go mod init` do?"*
- > "que hace el comando: go get github.com/shopspring/decimal" — *"What does `go get` do?"*
- > "pero No debemos subir todo junto? ... porque empezaremos por el backend?" —
  *"Shouldn't we push everything together? Why start with the backend?"* (small commits vs. one
  big commit; the frontend depends on the API contract, so the backend comes first)

### 6. The core logic

I typed `internal/calculator/calculator.go` from a skeleton (types, sentinel errors and an empty
`switch`) with hints. When I got stuck I asked:

> "dame la solucion aun no entiendo bien, ayudame"

*"Give me the solution, I still don't fully understand, help me."*

**Result:** the solution explained line by line, followed by two comprehension questions that I
answered (what `Calculate(Divide, 10, 0)` returns, and why only division needs an `if`). The AI
corrected my first answer: the important return value is the error, not `decimal.Zero`.

### 7. Backend tests and HTTP layer

I asked to continue after the calculator. The AI generated table-driven tests for the calculator
and the HTTP layer with only `net/http` (Go 1.22+ method routing), a 1 MB body limit, rejection of
unknown JSON fields, JSON errors with `400`, and `httptest` tests. I ran them, then called the
running API with `curl` and found out myself that `10 / 3` returns 16 decimal places.

### 8. Frontend

During `npm create vite` I asked about each prompt of the generator:

> "me pide decidir si oxlint o Eslint" — *"It asks me to choose between Oxlint and ESLint."*

> "me pregunta si add vite devtools?" — *"It asks whether to add Vite DevTools."* (No: a
> dependency must justify its place)

Then, with the generated code: a Vite proxy to avoid CORS in development, a typed API client that
checks the response shape at runtime, a `useCalculator` hook, pure validation functions, and the
components. For the layout I chose the **form** over the keypad.

### 9. Frontend tests

I asked how to test the UI. The result was Vitest + Testing Library + jsdom: pure validation
tests, API client tests with a mocked `fetch`, and screen tests that type and click like a user.
29 tests, 100% coverage of logic and components.

### 10. Documentation and delivery

> "dejamelo en español para mi y deja tambien el ingles. luego habria que subir a github?"

*"Leave me a Spanish version and keep the English one too. Then we'd have to push to GitHub?"*

> "la creo como publica?" — *"Do I create it as public?"*

**Result:** `README.md` (English) and `README.es.md` (Spanish); a public repository created
without a GitHub README/.gitignore so the first push would not conflict.

### 11. Final review

> "revisalo para poder enviarlo y armame el prompt que subiremos al git para que los reclutadores lo vean"

*"Review it so I can send it, and put together the prompts file we'll upload for the recruiters."*

**Result:** a fresh clone of the repository was built and tested from scratch, small formatting
issues were fixed, leftover template files were removed, and this file was written.

## Problems I hit and fixed along the way

These were real issues during development, and part of what I learned:

| Problem | Cause | Fix |
| --- | --- | --- |
| `go version` not found after installing Go | the open VS Code terminal kept the old `PATH` | restart VS Code |
| `go mod tidy`: "go.mod file not found" | I ran it from the repo root | Go commands run where `go.mod` is (`backend/`) |
| `curl` returned `invalid JSON body` | PowerShell mangles quotes inside `-d` | send the JSON from a file with `curl.exe -d "@body.json"` (the API's validation worked as designed) |
| `npm install` created `node_modules` in the repo root | wrong folder | delete it, run npm where `package.json` is (`frontend/`) |
| Component tests failed: `document` undefined | the editor saved an old copy of `vite.config.ts` without the `test` section (jsdom) | restore the config; only DOM tests failed, which pointed to the environment |
| A file entered the wrong commit | `git reset frontend/...` from inside `frontend/` (paths are relative) | `git commit --amend` with an accurate message, before pushing |
