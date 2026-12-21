# TDB Vazhipadu Booking

A small **vazhipadu (temple offering) booking app** for a temple board. Devotees pick a temple,
choose offerings, and book them in the name of a person and their birth star; temple staff look up
and cancel orders.

Built with **React 19 + TypeScript (strict) + Vite**, styled with **Tailwind CSS v4**. There is no
real backend: a typed, in-memory **mock API** (`src/api/`) behaves like a network.

## Run it

Requires Node 22 (see `.nvmrc`).

```bash
npm install
npm run dev            # start the app at http://localhost:5173
```

Set `VITE_MOCK_FAILURE_RATE` (0–1, default `0.1`) to change how often mock API calls fail, e.g.
`VITE_MOCK_FAILURE_RATE=0 npm run dev` for a run with no failures.

## Test and check

```bash
npm test               # run the tests once (Vitest + React Testing Library)
npm run test:coverage  # tests with coverage; fails below 90%
npm run lint           # oxlint, warnings fail
npm run typecheck      # tsc in strict mode
npm run build          # type-check and production build
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests with coverage and the build on every
pull request and every push to `main`.

## Mock API

`src/api/mockApi.ts` keeps its data in memory and behaves like a real network:

- every call returns a `Promise` that settles after a random **200–1000 ms**;
- calls fail with an `ApiError` (`code: 'NETWORK'`) at a configurable rate, **10%** by default — a
  failed call changes nothing;
- the seed has **3 temples with 8–10 offerings each** (some inactive) and **50 orders**, generated
  deterministically so the data is the same on every load.

| Function | Purpose |
|---|---|
| `getTemples()` | List temples |
| `getOfferings(templeId)` | A temple's offerings (active and inactive) |
| `createOrder(request)` | Place an order with one or more offerings; prices come from the catalogue |
| `getOrders(query)` | List orders, filtered by status, offering date and phone digits, 10 per page |
| `cancelOrder(orderId)` | Cancel a confirmed order |

Components get the API through `ApiContext` (`useApi()`), so tests pass in an instance with no
latency and no random failures (`src/test/render.tsx`).

Decisions made in setup:

- Prices are whole rupees (integers), so totals never hit floating-point rounding.
- Order statuses are `confirmed`, `completed` (past) and `cancelled`; only `confirmed` orders can be
  cancelled.
- Data lives in memory only, as the brief asks: orders placed in the app are lost on a page refresh.
- React Query is set to never retry automatically — each screen offers its own "Try again", and an
  automatic retry of `createOrder` could place an order twice.

## Project structure

```
src/
  api/        mock API, types, seed data, ApiContext
  domain/     domain constants (the 27 nakshatras)
  lib/        date and currency helpers
  pages/      route screens: booking (/) and orders (/orders)
  test/       test setup and render helpers
```

## Pull requests

| Problem | PR |
|---|---|
| P1 – Offerings list | _to be linked_ |
| P2 – Offering cart and order form | _to be linked_ |
| P3 – Order confirmation | _to be linked_ |
| P4 – Orders list | _to be linked_ |
| P5 – Mobile and accessibility | _to be linked_ |
