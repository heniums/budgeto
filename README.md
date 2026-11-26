# Budgeto

A personal finance & budgeting PWA. Track multiple wallets, categorize transactions, set per-category budget limits, and transfer between wallets — all in a clean, installable web app.

**Live demo:** <https://budgeto.heniums.vercel.app>

---

## Features

- **Multi-wallet tracking** — each wallet with its own currency (150+ supported)
- **Categorized transactions** — income and expenses with custom colored categories
- **Wallet-to-wallet transfers** — paired transactions in a single atomic operation
- **Budget management** — set per-category spending limits with monthly or custom periods
- **Balance adjustment** — correct wallet balances with a full audit trail
- **Server-side filtering** — by wallet, category, date range, and text search with infinite scroll
- **PWA** — installable on mobile and desktop, works offline
- **Onboarding wizard** — guides first-time users through initial setup

## Tech stack

| Layer      | Technology                                      |
| ---------- | ----------------------------------------------- |
| Frontend   | React 18, TypeScript, Tailwind CSS, shadcn/ui   |
| Backend    | Express, TypeScript                             |
| Database   | PostgreSQL (Neon in production, Docker for dev) |
| ORM        | Drizzle ORM with generated migrations           |
| Forms      | react-hook-form + Zod validation                |
| Testing    | Vitest, supertest, Testing Library (~400 tests) |
| Deployment | Vercel (frontend), Neon (database)              |

## Development

### Prerequisites

- Node.js 22+
- npm
- Docker (for the dev PostgreSQL container)

### Setup

```bash
git clone https://github.com/heniums/budgeto.git
cd budgeto
npm install
cp .env.example .env.local
```

### Run

```bash
# Full stack: starts the Docker PostgreSQL (compose.yaml, port 5433),
# applies migrations, then runs server + client
npm run dev

# Stop the PostgreSQL container
npm run dev:down
```

The server runs on port 3000, the client on port 5173.

### Other commands

```bash
npm test            # Run all tests (server + client)
npm run test:watch  # Watch mode
npm run lint        # ESLint (zero warnings allowed)
npm run build       # Type-check + bundle
npm run db          # Start the Docker PostgreSQL on port 5433
npm run db:migrate  # Run Drizzle migrations
```

## Project structure

```
budgeto/
├── client/src/          # React SPA
│   ├── pages/           # Route pages (Home, Budgets, SignIn, etc.)
│   ├── components/      # UI components + shadcn/ui primitives
│   ├── api/             # Axios client with JWT interceptor
│   ├── auth/            # AuthContext, route guards
│   ├── lib/             # Utilities (currencies, date ranges, transfers)
│   └── hooks/           # Custom hooks
├── server/src/          # Express API
│   ├── auth/            # JWT auth (register, login, profile, change-password)
│   ├── wallets/         # Wallet CRUD + balance adjustment
│   ├── categories/      # Category CRUD
│   ├── transactions/    # Transaction CRUD + transfers
│   ├── budgets/         # Budget management with period computation
│   └── db/              # Drizzle schema + pool client
├── server/migrations/   # Generated SQL migrations
├── scripts/             # Icon generation (generate-icons.mts)
└── specs/               # Product specs and epics
```

## Deployment notes

The server's rate limiting (`express-rate-limit`) makes assumptions about the
production topology that must hold for limits to be correct:

- **Behind one reverse proxy** that terminates TLS and appends to
  `X-Forwarded-For` (`trust proxy` is set to exactly one hop in
  `server/src/app.ts`). The proxy must not pass client-supplied
  `X-Forwarded-For` through untouched, or clients can spoof their rate-limit
  bucket.
- **The app port is not directly reachable** from the internet. If clients can
  bypass the proxy, they control `req.ip` and get unlimited buckets.
- **Single server instance**. Limiter stores are in-memory per process; running
  multiple instances multiplies every limit by the instance count.

## License

MIT
