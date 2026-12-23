# Contributing to Inowo App

Thanks for helping. This guide explains how the app is put together, how the wallet code works, and what to check before you open a pull request. Read it once and you should be able to find your way around without opening every file.

- [Getting set up](#getting-set-up)
- [How the app is structured](#how-the-app-is-structured)
- [Server components and client components](#server-components-and-client-components)
- [The wallet: `useWallet`](#the-wallet-usewallet)
- [Sending transactions: `useTransaction`](#sending-transactions-usetransaction)
- [Testing and mocking the wallet](#testing-and-mocking-the-wallet)
- [Verification bar before opening a PR](#verification-bar-before-opening-a-pr)
- [Pull request conventions](#pull-request-conventions)

## Getting set up

Follow [Getting started](./README.md#getting-started) in the README: Node.js 20+, `npm install`, copy `.env.example` to `.env.local`, then `npm run dev`. To see real data, run [inowo-api](https://github.com/inowo-labs/inowo-api) locally or point `NEXT_PUBLIC_API_URL` at a deployed one. To sign transactions, use the [Freighter](https://www.freighter.app/) extension on Testnet (see [Try it on testnet](./README.md#try-it-on-testnet)).

## How the app is structured

The app has **no backend or database of its own** ([ADR 0001](./docs/adr/0001-no-own-database.md)). Data moves in two directions:

| Direction  | Where it happens                | Goes through                                                                                 |
| ---------- | ------------------------------- | -------------------------------------------------------------------------------------------- |
| **Reads**  | Server components (pages)       | `app/lib/api.ts` → [inowo-api](https://github.com/inowo-labs/inowo-api), `cache: "no-store"` |
| **Writes** | Client components (wallet code) | `app/lib/contract.ts` → signed by Freighter → submitted to the Soroban contract              |

```
app/
├── layout.tsx            Root layout: wraps every page in <WalletProvider>
├── page.tsx, events/, organizers/, activity/, status/ …
│   ├── page.tsx          Server component: fetches with `api` and renders
│   ├── loading.tsx       Route-level loading state (required, see check:routes)
│   └── error.tsx         Route-level error boundary (required, see check:routes)
├── dashboard/, tickets/  Thin pages that render a single wallet component
├── api/stats/route.ts    The only route handler: proxies platform stats for StatsStrip polling
├── components/           Shared UI (mostly server components)
│   └── wallet/           Everything that needs the wallet (all client components)
└── lib/
    ├── api.ts            Typed read client for inowo-api
    ├── contract.ts       Soroban calls: `inowo.*` writes and reads, `invoke`, `friendlyError`
    ├── format.ts         USDC, date and address formatting
    ├── pricing.ts        High-price warning threshold
    └── types.ts          Shapes returned by inowo-api
```

Amounts are USDC **stroops** (1 USDC = 10,000,000) held as strings from the API and `bigint` in contract calls. Use `formatUsdc` and `parseUsdc`; never convert through `Number`.

Every component is listed with its purpose in [docs/COMPONENTS.md](./docs/COMPONENTS.md). Check it before writing a new one.

## Server components and client components

This is a Next.js App Router app, so **every file is a server component unless it starts with `"use client"`**.

### Server components: pages that fetch data

Route files (`page.tsx`, `layout.tsx`, `loading.tsx`, `not-found.tsx`) and presentational components such as `EventCard`, `StatusBadge`, `AddressLink` and `Breadcrumbs` are server components. Pages are `async` and fetch on the server with the `api` client:

```tsx
// app/events/[id]/page.tsx (shortened)
import { api } from "../../lib/api";
import EventActions from "../../components/wallet/EventActions";

export default async function EventPage({ params }: Props) {
  const event = await loadEvent((await params).id);
  const tiers = await api.tiers(event.id);
  return (
    <>
      <h1>{event.name}</h1>
      {/* Server data is passed down to the client component as plain props. */}
      <EventActions eventId={event.id} status={event.status} tiers={tiers} /* … */ />
    </>
  );
}
```

Rules for server components:

- Fetch with `api.*` from `app/lib/api.ts`. It sets `cache: "no-store"` because contract state changes with every transaction.
- Turn a 404 from the API into `notFound()`; let other errors throw to the route's `error.tsx`.
- When `generateMetadata` and the page need the same data, share one loader wrapped in React's `cache` so it is fetched once per request (see `app/events/[id]/page.tsx`).
- No hooks, no event handlers, no `window`.
- Every route folder needs a `loading.tsx` and an `error.tsx`. `npm run check:routes` enforces this; the only exceptions are listed in `scripts/check-route-boundaries.mjs`.

### Client components: anything that uses the wallet or the browser

A file needs `"use client"` on its first line when it uses state or effects, browser APIs (clipboard, `localStorage`, `sessionStorage`), event handlers, or the wallet. Everything under `app/components/wallet/` is a client component.

Rules for client components:

- Keep them as leaves. A page stays a server component and renders the client component with serialisable props (numbers, strings, plain objects), as in the example above. Don't add `"use client"` to a page to make one button interactive; move the button into its own component.
- Don't fetch the page's main data again on the client. The server already did; after a transaction `useTransaction` calls `router.refresh()`, which re-runs the server component and streams fresh props down.
- Client code may read directly from the contract (`inowo.walletBalance`, `inowo.getTicket`) or the API (`MyTickets`) when the data depends on the connected wallet and so cannot be known on the server.
- Use the shared `inputClass`, `buttonClass` and `panelClass` from `app/components/wallet/styles.ts` for wallet forms.

**Rule of thumb:** if it shows data, make it a server component. If it reacts to the user or needs the wallet, make the smallest piece that does so a client component.

## The wallet: `useWallet`

`app/components/wallet/WalletProvider.tsx` holds the wallet state in React context. `app/layout.tsx` wraps every page in `<WalletProvider>`, so any client component can call `useWallet()`. Calling it outside the provider throws.

```ts
const { address, connecting, error, connect, disconnect, sign } = useWallet();
```

| Field                                         | Meaning                                                                                                                                                   |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `address`                                     | The connected Stellar address (`G…`), or `null` when disconnected. On load the provider reconnects silently if the site was already allowed in Freighter. |
| `connecting`                                  | `true` while `connect()` is running.                                                                                                                      |
| `error`                                       | A message to show the user, e.g. Freighter not installed or on the wrong network.                                                                         |
| `connect()`                                   | Checks Freighter is installed, requests access, and checks the network passphrase matches `NEXT_PUBLIC_NETWORK_PASSPHRASE`.                               |
| `disconnect()`                                | Forgets the address in this app (Freighter keeps its own permission).                                                                                     |
| `connectedNotice`, `dismissConnectedNotice()` | Drive the short "connected" notice in `ConnectButton`.                                                                                                    |
| `sign`                                        | A `Signer`: takes transaction XDR, re-checks the network, asks Freighter to sign, and returns the signed XDR.                                             |

The usual pattern in a wallet component is: if `address` is `null`, render `<ConnectButton />` instead of the form; otherwise render the form and pass `address` and `sign` into a contract call.

## Sending transactions: `useTransaction`

Every write goes through `app/lib/contract.ts`. Each `inowo.*` write method takes the caller's address and the `sign` function, then `invoke()`:

1. builds the contract call,
2. **simulates** it (fills in fees and auth, and fails early, before any signature, if the contract would reject it),
3. asks the wallet to **sign** through `sign`,
4. **submits** it and polls until it is confirmed,
5. notifies `onTransactionConfirmed` listeners (this is how `useUsdcBalance` refreshes the balance) and returns `{ hash, value }`.

`useTransaction()` in `app/components/wallet/useTransaction.tsx` wraps that for components:

```tsx
const { address, sign } = useWallet();
const { busy, outcome, run } = useTransaction();

async function sponsor() {
  if (!address) return;
  const ok = await run(
    () => inowo.sponsorEvent(address, eventId, amount, sign),
    "Thanks for sponsoring!"
  );
  if (ok) setAmount("");
}

return (
  <>
    <button disabled={busy} onClick={sponsor} className={buttonClass}>
      {busy ? "Confirming…" : "Sponsor"}
    </button>
    <TxOutcome outcome={outcome} />
  </>
);
```

- `run(action, successMessage)` sets `busy`, clears the last outcome, awaits the action, and returns `true` or `false`.
- On success it stores `{ ok: true, message, hash }` and calls `router.refresh()` so the server component re-reads the new contract state.
- On failure it stores `{ ok: false, message }`, where the message comes from `friendlyError()`. That turns contract error codes and wallet rejections into readable text, so don't show raw errors yourself.
- `<TxOutcome outcome={outcome} />` renders the result as a polite status (with a "View transaction" link) or an assertive alert.

Components that need custom result handling (`CheckInPanel`, `MyTickets`, `CreateEventForm`) call `inowo.*` and `friendlyError` directly instead, but follow the same steps.

## Testing and mocking the wallet

Tests use Vitest and React Testing Library and sit next to the code they test. [TESTING.md](./TESTING.md) has the full conventions. In short:

- Component tests start with `// @vitest-environment jsdom` and call `afterEach(cleanup)`.
- Use built-in Vitest matchers (`toBeTruthy()`, `toBeNull()`); `jest-dom` is not installed.
- Never touch the real Freighter extension or network. Mock `./WalletProvider`, `./useTransaction` and `../../lib/contract` at the top of the file. Use `vi.hoisted` for wallet state that changes between tests:

```tsx
const wallet = vi.hoisted(() => ({ address: null as string | null }));

vi.mock("./WalletProvider", () => ({
  useWallet: () => ({
    address: wallet.address,
    connecting: false,
    error: null,
    connect: vi.fn(),
    disconnect: vi.fn(),
    sign: vi.fn(),
  }),
}));

vi.mock("./useTransaction", () => ({
  useTransaction: () => ({ busy: false, outcome: null, run: vi.fn() }),
  TxOutcome: () => null,
}));
```

Set `wallet.address = "G…"` in a test for the connected state and leave it `null` for the disconnected one. Write the failing test first, then the change.

## Verification bar before opening a PR

CI runs these on every pull request. Run them locally, in this order, and make sure each one passes:

```bash
npm run format:check   # Prettier (run `npm run format` to fix)
npx tsc --noEmit       # Type check, test files included
npm test               # Vitest unit and component tests
npm run check:routes   # Every route has loading.tsx and error.tsx
npm run lint           # ESLint
npm run build          # Production build
```

CI also runs `npm audit --audit-level=high`, so don't add dependencies with known high-severity advisories.

## Pull request conventions

- Branch from an up-to-date `main` of [inowo-labs/inowo-app](https://github.com/inowo-labs/inowo-app) and open the PR against it.
- Use [Conventional Commit](https://www.conventionalcommits.org/) prefixes in commit and PR titles: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- Fill in the [pull request template](./.github/PULL_REQUEST_TEMPLATE.md): a `Closes #<issue>` line for each issue, what changed, how you tested it, and the verification checkboxes.
- Keep a PR to what its issues ask for. If you notice something else, open an issue with the [templates](./.github/ISSUE_TEMPLATE/).
- If you add, rename or remove a component, update [docs/COMPONENTS.md](./docs/COMPONENTS.md). A test fails if you forget.
- If you add an environment variable, add it to `.env.example` and the README table.
