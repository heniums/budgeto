# Changelog

All notable changes to this project are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Changed
- Local development runs PostgreSQL in Docker (`compose.yaml`, port 5433, `postgres:17-alpine`) instead of embedded PostgreSQL: `npm run dev` starts the container detached, applies migrations, then runs server + client; the container keeps running after Ctrl+C and is stopped with `npm run dev:down`
- Dev environment variables moved from `.env` to a gitignored `.env.local` (template: `cp .env.example .env.local`); server and Drizzle config load `.env.local` only
- Removed `scripts/dev.mts` and `scripts/start-db.mts`; the `--lcdb` flag is gone and `npm run db` now starts the Docker container

## [2.0.0] — 2026-11-26

### ⚠ Breaking Changes
- Budget totals are no longer stored: `totalAmount` is derived on the fly as the sum of the budget's category limits. API consumers must stop sending `totalAmount` on budget create/update; responses no longer include `totalAmount` (stored) or `remaining`/`totalRemaining` fields (clients derive remaining from `totalAmount - spent`)
- Migration 0017 drops the `budget.total_amount` column

### Changed
- Budget form no longer asks for a total amount; per-category limits define the budget
- Budget cards and dashboard progress widget compute remaining locally, with per-category progress bars coloring over/under budget via a new `indicatorClassName` prop on `Progress`
- Dropped the "sum of category limits cannot exceed total" validation (no longer meaningful)

## [1.9.0] — 2026-11-03

### Added
- Shape-matched loading skeletons across the client: dashboard widgets (stat/list/progress/chart), transaction list with grouped period skeletons and summary-chip placeholders, budget cards, wallet/category modals, and filter pickers; infinite scroll appends skeleton rows instead of a "Loading more…" span, and deep-linked edit dialogs (`?tx=`, `?budget=`) show skeletons while fetching

## [1.8.0] — 2026-11-02

### Added
- Deep-linkable URLs: opening a transaction, transfer, wallet, category, or budget dialog writes its identity into the query string (`?tx=<id|new>`, `?transfer=new`, `?wallet=`, `?category=`, `?budget=`), so any open dialog can be shared, bookmarked, and reopened directly; browser Back closes the dialog, and stale transaction and budget ids close themselves

## [1.7.1] — 2026-11-01

### Fixed
- Show the Wallet column in the transactions table on mobile and render the wallet name as a colored pill matching the category pill
- Compact transaction date cells: time only on day/custom presets, `MMM D, h:mm A` on week/month/year, with the month/year left to the sticky period header

## [1.7.0] — 2026-11-01

### Added
- Rate limiting on the register, login, refresh, and logout endpoints via express-rate-limit
- Production startup validation requiring a JWT_SECRET of at least 32 characters
- Validate id path parameters on wallet and transaction routes so malformed ids return 400 instead of a database error

### Changed
- Migrate client data fetching from manual effects to TanStack Query with shared hooks and a central query-key registry
- Return a generic body for unhandled server errors; error details are logged server-side and no longer echoed to clients

### Fixed
- A rate-limited token refresh (429) no longer signs the user out; the session is kept for a retry after the window passes
- Block dismissing the transaction delete dialogs while a delete is in flight so the failure error is never swallowed
- Dispatch unauthorized event exactly once when a shared token refresh fails
- Stop infinite 401 refresh retries by marking retried requests with `skipRefresh`
- Keep an explicit login from being overwritten by a racing mount-time refresh
- Clear the refresh cookie in the change-password response after token revocation
- Accept case-insensitive Bearer auth schemes per RFC 7235 in the auth middleware
- Clear the client query cache on sign out so a re-login never renders the previous session's data
- Backed the server cache with Keyv over lru-cache via a TTL adapter, bounding it to 5,000 entries instead of unbounded in-memory growth
- Switched cache invalidation to per-user key versions
- Moved budget and category writes into database transactions so partial writes roll back on failure
- Surfaced delete failures in the transaction cascade dialog and disabled the action while in flight
- Added a retry button to the dashboard error state
- Made transfer cascade deletes retryable by treating already-deleted legs as success and refreshing the list even when a leg fails
- Set `trust proxy` to one hop so rate limiting keys on real client IPs behind the production reverse proxy instead of throwing on X-Forwarded-For
## [1.6.0] — 2026-08-13

### Added

**Design system**

- Memphis Vault — new visual identity introducing a primitive shell (`Button`, `Card`, `Dialog`, `Field`, `Chip`, `Sidebar`, etc.) layered on top of shadcn/ui primitives
- Decor components — `DecoratedCard` with corner accents and `Squiggle` for chart canvas flair
- Memphis Green palette — replaces the prior design tokens with a warmer, higher-contrast palette
- Landing page UI refresh aligned to the Memphis system
- Per-widget dashboard configuration with per-widget filters and column/row spans (PR #52)
- Bolder widget typography in the Memphis voice and widget chrome aligned with Memphis Vault (PR #59)
- `.glass` and `.glass-strong` utility classes for translucency across dialogs and pickers

**Mobile**

- Responsive dashboard layouts and transaction filter polish (PR #57)

### Changed

- Migrated layout, landing, dashboard widgets, forms, pickers, and modals to Memphis primitives across PRs #54–#56
- Wallet/category chips — selected variants use the full category color background with white text; unselected use a subtle tint with colored text
- Standardized chip and form control sizes across `TransactionForm`

### Removed

- `WidgetAccent.tsx` and the corner-accent pattern on the Home dashboard (replaced by `DecoratedCard` in the Memphis system)

### Fixed

- Widget configuration modal now renders a dim backdrop, matching other modals (PR #59)
- Suppressed phantom horizontal scrollbar in dialogs and pickers (PR #59)

---

## [1.5.0] — 2026-08-03

### Added

**Transactions**

- Per-group net values on transactions screen — each day/week/month/year header shows its net total
- Server endpoint `GET /transactions/summary` now returns per-group nets grouped by local timezone
- Timezone-aware grouping — client sends local timezone offset for accurate per-group aggregation
- Multi-currency support — groups with transactions in different currencies show all nets inline

### Changed

- `startOfWeek` simplified to use dayjs `startOf('week')` with Monday-anchored locale configuration
- `getIntervalBounds` week case refactored to use `d.startOf('week')` directly

### Fixed

- Summary now returns nets for all days in the selected interval (previously only today showed net values)


## [1.3.0] — 2026-08-02

### Added

**Authentication & Accounts**

- Refresh token authentication with silent renewal via httpOnly cookies
- Secure cookie-based sessions — tokens no longer stored in `localStorage`
- Automatic session refresh — expired access tokens silently renewed via `POST /auth/refresh` with request retry
- Refresh token rotation with revoke-on-password-change and idempotent logout
- Access token lifetime shortened to 15 minutes; refresh tokens valid for 7 days
- New `refresh_tokens` database table for server-side token storage

**Dashboard & Analytics**

- Interactive dashboard with 12 configurable widgets (income trends, expense breakdown, category spending, budget progress, recent transactions)
- Drag-and-drop sortable grid layout with per-widget column/row spans
- Widget visibility settings — show/hide individual widgets
- Dashboard data provider with real-time summary statistics from server endpoints
- Work in Progress badge on Home page indicating ongoing development

**Transactions**

- Time-of-day support in transaction dates (displayed as M/D/YYYY h:mm A)
- Income/expense toggle buttons in transaction form (amount input always positive, sign applied at submit)
- Incremental list updates after create/edit/delete (no full refetch needed)
- Filter-aware insertion — new transactions only appear if they match active filters

**Wallet & Category Selection**

- Horizontal overflow scrolling for long wallet/category lists
- Sticky "More" button that opens fuzzy-search popup for easier selection
- FuzzyItemPicker reusable component for searchable item selection across the app
- Right-edge gradient fade to indicate more content available

**User Settings**

- Extended auth context with `updateSettings()` for user profile management
- User settings table in database for widget preferences and dashboard configuration

**Database**

- Foreign key indexes on wallets.user_id, categories.user_id, transactions.wallet_id, transactions.category_id
- Resolved category.type drift issue (type now derived from transaction amount sign)
- User settings and widgets tables for dashboard customization

### Changed

- Authentication profile update endpoint renamed from `updateUserName` to `updateUserProfile` for broader field support
- Vercel deployment domain updated to budgeto.heniums.vercel.app

### Fixed

- Popover dismissal race condition in searchable picker (use onMouseDown with preventDefault)
- Dashboard grid drag overlay using pixel dimensions instead of CSS grid spans
- Migration journal timestamp corrections
- Code review issues across multiple PRs (#37, #39, #41, #42)

---

## [1.0.0] — 2026-07-26

### Added

**Authentication & accounts**

- Sign up and sign in with JWT session persistence in `localStorage`
- Profile management — edit display name, change password
- Protected route guard with redirect and return-url preservation
- Guest route guard for public pages (landing, sign in, sign up)
- Auth-aware landing page header — shows user name and sign-out when logged in
- Session resilience — preserves login on transient `getMe` failures

**Wallets**

- Multi-wallet CRUD with name, currency, and optional notes
- Per-wallet currency selection from 150+ ISO 4217 codes
- Default currency auto-detected from browser locale
- Currency formatting via `Intl.NumberFormat` with per-wallet locale
- Balance adjustment — atomic, row-locked transaction with audit trail
- Initial balance field on wallet create and edit forms
- Computed balances via `SUM(transactions.amount)` — no denormalized state

**Categories**

- Category CRUD with custom hex colors
- Implicit type detection from transaction amount sign (positive = income, negative = expense)
- Category deletion sets transactions to `null` (preserves history)

**Transactions**

- Transaction CRUD with signed amounts
- Wallet-to-wallet transfers — paired withdrawal + deposit in a single DB transaction
- Server-side filtering by wallet, category, date range, and text search
- Date range presets (this week, this month, last month, this year, custom)
- Infinite scroll with `IntersectionObserver`
- Transaction detail dialog with edit and delete actions

**Budgets**

- Multi-category budgets with per-category spending limits
- Monthly and custom date-range period support
- Period navigation (previous / next / today)
- Progress bars showing spent vs. limit per category
- Over-budget visual indicators

**UI/UX**

- React 18 SPA with React Router and anchor-based navigation
- Tailwind CSS + shadcn/ui component library (Button, Dialog, Form, Table, Tabs, etc.)
- PWA support — installable, offline-capable, auto-update via Workbox
- Top-level tab navigation: Home, Budgets, Settings (Wallets / Categories / User)
- Onboarding wizard for first-time users (dismissable, stored in `localStorage`)
- Chip selectors for wallet and category in transaction forms
- Row-click modals for inline wallet and category editing
- Skeleton loading UI for all data-driven pages
- Form validation with `react-hook-form` + Zod schemas
- Microcopy and placeholder text across all form inputs
- Accessible — ARIA labels, keyboard navigation, Enter-to-submit

**Infrastructure**

- TypeScript monorepo — React client, Express API server, PostgreSQL
- Drizzle ORM with typed schema and generated SQL migrations
- Layered server architecture: router → controller → service → repository
- Ownership enforcement on every resource mutation (404 for unauthorized access)
- Domain error system with branded `AppError` and central handler
- 400+ tests — server integration (supertest + embedded PostgreSQL) and client components (Testing Library + jsdom)
- 80% coverage thresholds enforced via Vitest
- Vercel deployment (frontend) + Neon PostgreSQL (database)
- Embedded PostgreSQL for local development (`npm run db`)
- ESLint flat config with strict TypeScript rules (no `any`, no non-null assertions)
- Prettier formatting (single quotes, semicolons, trailing commas)

---

[Unreleased]: https://github.com/heniums/budgeto/compare/v2.0.0...HEAD
[2.0.0]: https://github.com/heniums/budgeto/compare/v1.9.0...v2.0.0
[1.9.0]: https://github.com/heniums/budgeto/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/heniums/budgeto/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/heniums/budgeto/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/heniums/budgeto/releases/tag/v1.6.0
[1.5.0]: https://github.com/heniums/budgeto/releases/tag/v1.5.0
[1.4.0]: https://github.com/heniums/budgeto/releases/tag/v1.4.0
[1.3.0]: https://github.com/heniums/budgeto/releases/tag/v1.3.0
[1.0.0]: https://github.com/heniums/budgeto/releases/tag/v1.0.0

