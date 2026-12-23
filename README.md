# Inowo App

[![CI](https://github.com/inowo-labs/inowo-app/actions/workflows/ci.yml/badge.svg)](https://github.com/inowo-labs/inowo-app/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Web frontend for [Inowo](https://github.com/inowo-labs/inowo-Contract) — sponsorship escrow and accountable event budgets on Stellar.

Organizers create events and manage check-in, sponsors fund events and see every contribution, and attendees buy tickets — all signed with a Stellar wallet and settled in USDC by the contract.

Built with Next.js, TypeScript, and Tailwind CSS.

## Table of contents

- [Architecture](#architecture)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Stack](#stack)
- [Pages](#pages)
- [Try it on testnet](#try-it-on-testnet)
- [Open for contributors](#open-for-contributors)
- [Contributing](#contributing)
- [Related repos](#related-repos)
- [Local test data](#local-test-data)
- [License](#license)

## Architecture

This app has no backend or API routes of its own. All state-changing writes (creating events, publishing budgets, sponsoring, buying tickets, checking in, releasing funds, and claiming refunds) are signed by the user's Stellar wallet and submitted directly to the Soroban smart contract, while all reads are fetched from [inowo-api](https://github.com/inowo-labs/inowo-api).

## Screenshots

### Homepage

![Inowo homepage](./docs/screenshots/homepage.png)

### Events list

![Inowo events list](./docs/screenshots/events-list.png)

### Event detail

![Inowo event detail](./docs/screenshots/event-detail.png)

### Organizer panel

![Inowo organizer panel](./docs/screenshots/organizer-panel.png)

## Getting started

### Prerequisites

- Node.js 20+
- npm

### Install dependencies

```bash
npm install
```

### Set up environment

```bash
cp .env.example .env.local
# Edit .env.local and set NEXT_PUBLIC_API_URL
```

### Run the dev server

```bash
npm run dev
# App runs at http://localhost:3000
```

### Build for production

```bash
npm run build
```

## Environment variables

The app uses the following environment variables. Copy `.env.example` to `.env.local` and fill in the values before running locally.

| Variable                              | Purpose                                                                     | Default                                                    |
| ------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`                 | Base URL for the Inowo read API                                             | `http://localhost:3001`                                    |
| `NEXT_PUBLIC_CONTRACT_ID`             | Inowo contract the wallet signs transactions for                            | `CCWFDV2MIDV7QOEUJNZDFRRJY75O7S65JPVJ2S2WNARJ4INEMDTCNOPV` |
| `NEXT_PUBLIC_STELLAR_RPC_URL`         | Soroban RPC used to simulate and submit transactions                        | `https://soroban-testnet.stellar.org`                      |
| `NEXT_PUBLIC_NETWORK_PASSPHRASE`      | Network the wallet must be on                                               | `Test SDF Network ; September 2015`                        |
| `NEXT_PUBLIC_HIGH_PRICE_WARNING_USDC` | Ticket price threshold (in USDC) above which a confirmation prompt is shown | `10000`                                                    |

```bash
cp .env.example .env.local
```

> `.env.local` is gitignored and should never be committed. `.env.example` is committed and kept up to date so contributors always know what variables are required.

## Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styles:** Tailwind CSS
- **Contract interaction:** `@stellar/stellar-sdk` (simulate, submit) and `@stellar/freighter-api` (wallet signing)

## Pages

| Route                   | What it shows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                     | Landing page                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `/events`               | Every event on the contract, open events first, with escrow balance and funding progress                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `/events/[id]`          | Event detail: status, ticket tiers, every sponsorship, every payout with its memo and receipt hash (if one is attached, linked to its URI), escrow and released totals. With a connected wallet: **sponsor** or **buy a ticket** (active events), **claim a sponsorship refund** (cancelled events), or — if the event missed its funding deadline — **cancel it and open refunds**, no organizer required. The event's organizer also gets controls to **publish a budget** before anyone funds the event, **end** or **cancel** the event, **release funds** against a budget line, and **attach a receipt hash** to a payout as proof of spend |
| `/dashboard`            | Create an event: details, funding goal and deadline, and ticket tiers, signed with the connected wallet, which becomes the organizer                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `/events/[id]/check-in` | Organizer-only: look up a ticket by ID and check it in at the door. Linked from the event page's Organizer panel                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `/tickets`              | Every ticket the connected wallet holds, across every event, with its status (valid, checked in, refunded, refund available) and a **claim refund** button on cancelled events                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

Event pages read live from [inowo-api](https://github.com/inowo-labs/inowo-api) on every request. Run the API locally (or point `NEXT_PUBLIC_API_URL` at a deployed one) to see data.

## Try it on testnet

1. Install the [Freighter](https://www.freighter.app/) browser extension and switch it to **Testnet**.
2. Fund your account with Friendbot (Freighter offers this for new testnet accounts).
3. In Freighter, add the asset **USDC** issued by `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5` (Circle testnet USDC).
4. Get testnet USDC from [faucet.circle.com](https://faucet.circle.com) (choose Stellar).
5. Open an active event, click **Connect wallet**, and sponsor or buy a ticket. The page refreshes with your contribution once the transaction confirms.

## Open for contributors

| Feature                                                       | Difficulty | Issue                                                    |
| ------------------------------------------------------------- | ---------- | -------------------------------------------------------- |
| My tickets page with ticket refunds                           | Medium     | [#31](https://github.com/inowo-labs/inowo-app/issues/31) |
| Refund history on cancelled events                            | Easy       | [#33](https://github.com/inowo-labs/inowo-app/issues/33) |
| Unit tests for amount parsing, formatting, and error messages | Easy       | [#34](https://github.com/inowo-labs/inowo-app/issues/34) |
| Mobile layout — nav overflows on small screens                | Easy       | [#35](https://github.com/inowo-labs/inowo-app/issues/35) |
| Shared footer on every page                                   | Easy       | [#5](https://github.com/inowo-labs/inowo-app/issues/5)   |
| Highlight the active nav link                                 | Easy       | [#7](https://github.com/inowo-labs/inowo-app/issues/7)   |

See the [Issues](https://github.com/inowo-labs/inowo-app/issues) tab for scoped tasks.

## Contributing

- [CONTRIBUTING.md](./CONTRIBUTING.md): how server and client components are split, how `useWallet` and `useTransaction` work, and the checks to run before opening a PR.
- [docs/COMPONENTS.md](./docs/COMPONENTS.md): every reusable component under `app/components/` and what it is for. Check it before writing a new one.
- [TESTING.md](./TESTING.md): test conventions, including how to mock the wallet.

## Related repos

- [inowo-Contract](https://github.com/inowo-labs/inowo-Contract) — Soroban smart contract (Rust)
- [inowo-api](https://github.com/inowo-labs/inowo-api) — read API over the contract

## Local test data

To run the full local stack with real contract data:

1. Follow [inowo-Contract's setup instructions](https://github.com/inowo-labs/inowo-Contract#readme), deploy or select a testnet contract, and run its `scripts/seed-testnet.sh` script.
2. Follow [inowo-api's setup instructions](https://github.com/inowo-labs/inowo-api#readme), configure it with the same contract ID and network, and start the API locally.
3. Copy `.env.example` to `.env.local`, set `NEXT_PUBLIC_API_URL=http://localhost:3001` and the same testnet contract settings, then run `npm run dev` here.

The app reads events and tickets from the API; the contract seed script and API must be running before the pages can show local test data.

## License

[MIT](./LICENSE)
