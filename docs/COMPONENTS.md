# Component inventory

Every module under `app/components/`, what it is for, and where it is used today. Check this list before writing a new component: if one here already does the job, reuse it.

**Kind** says where the code runs:

- **Server**: no `"use client"` directive. Renders on the server and can be imported by any page. It can still be rendered inside a client component, as `EventCard` is inside `EventsGrid`.
- **Client**: starts with `"use client"`. Needed for state, effects, browser APIs (clipboard, storage) or the wallet.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for when to choose which.

## Shared components (`app/components/`)

| File                                     | Kind   | Purpose                                                                                                               | Used by                                                          |
| ---------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `app/components/AddressLink.tsx`         | Server | Short Stellar address linking to the account on Stellar Expert (opens in a new tab, full address in the title).       | `/activity`, `/events/[id]`                                      |
| `app/components/BackButton.tsx`          | Client | "← Back" button that goes to the previous page in browser history. Optional `label`.                                  | `/events/[id]`, `/events/[id]/check-in`, `/organizers/[address]` |
| `app/components/Breadcrumbs.tsx`         | Server | Accessible breadcrumb trail from a list of `{ label, href? }`; the last item is marked as the current page.           | `/events/[id]`, `/organizers`, `/organizers/[address]`           |
| `app/components/ConsentBanner.tsx`       | Client | Analytics consent prompt (accept / decline), remembered in `localStorage`. Not mounted on any page yet.               | none                                                             |
| `app/components/CopyAddressButton.tsx`   | Client | Copies a Stellar address to the clipboard and briefly confirms "copied" or "failed".                                  | `/organizers/[address]`                                          |
| `app/components/CopyEventLinkButton.tsx` | Client | Copies the current page URL so an event can be shared.                                                                | `/events/[id]`                                                   |
| `app/components/EventCard.tsx`           | Server | Event summary card: name, status, date, venue, funding progress bar, links to the event page.                         | `EventsGrid`, `/organizers/[address]`                            |
| `app/components/EventsGrid.tsx`          | Client | Grid of `EventCard`s with a search-by-name filter and an empty state.                                                 | `/events`                                                        |
| `app/components/Nav.tsx`                 | Server | Top navigation bar with the page links, network label and the wallet `ConnectButton`.                                 | Every page, loading and error screen                             |
| `app/components/Spinner.tsx`             | Server | Loading spinner (`sm`, `md`, `lg`) with `role="status"`.                                                              | Every route's `loading.tsx`                                      |
| `app/components/StatsStrip.tsx`          | Client | Platform totals (events, raised, released). Starts from server data and refreshes from `/api/stats` every 60 seconds. | `/`                                                              |
| `app/components/StatusBadge.tsx`         | Server | Coloured pill for an event status: `Active`, `Ended` or `Cancelled`.                                                  | `EventCard`, `/events/[id]`                                      |
| `app/components/TestnetBanner.tsx`       | Client | "Testnet deployment" notice at the top of every page, dismissible for the browser session.                            | Root layout                                                      |

## Wallet components (`app/components/wallet/`)

Everything in this folder that renders UI needs a connected wallet or can prompt for one. All of it is client code.

| File                                             | Kind   | Purpose                                                                                                                                                          | Used by                             |
| ------------------------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `app/components/wallet/WalletProvider.tsx`       | Client | Context provider for the Freighter wallet. Exports `WalletProvider` and the `useWallet()` hook (address, connect, disconnect, sign, network checks).             | Root layout; every wallet component |
| `app/components/wallet/ConnectButton.tsx`        | Client | Connect / disconnect button showing the short address and USDC balance, plus connection errors.                                                                  | `Nav` and every wallet panel        |
| `app/components/wallet/CheckInPanel.tsx`         | Client | Organizer-only door check-in: look up a ticket by ID and redeem it.                                                                                              | `/events/[id]/check-in`             |
| `app/components/wallet/CreateEventForm.tsx`      | Client | Create-event form: details, funding goal and deadline, ticket tiers. Signed by the connected wallet, which becomes the organizer.                                | `/dashboard`                        |
| `app/components/wallet/EventActions.tsx`         | Client | Visitor actions on an event: sponsor, buy a ticket, claim a sponsorship refund, or expire an event that missed its funding deadline.                             | `/events/[id]`                      |
| `app/components/wallet/HighPriceNotice.tsx`      | Client | Non-blocking "are you sure?" warning when a ticket price is above the high-price threshold.                                                                      | `CreateEventForm`, `OrganizerPanel` |
| `app/components/wallet/MyTickets.tsx`            | Client | Every ticket the connected wallet holds across all events, with status and refund / transfer actions.                                                            | `/tickets`                          |
| `app/components/wallet/OrganizerPanel.tsx`       | Client | Organizer controls on their own event: edit details and tiers, publish budget lines, release funds, attach receipts, end or cancel (with a confirmation dialog). | `/events/[id]`                      |
| `app/components/wallet/OrganizerProfileLink.tsx` | Client | "Organized by … view your profile" link for the connected wallet. Renders nothing when disconnected.                                                             | `/dashboard`                        |

### Wallet hooks and helpers

| File                                              | Kind   | Purpose                                                                                                                                                                 | Used by                          |
| ------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `app/components/wallet/useTransaction.tsx`        | Client | `useTransaction()` runs a contract call and tracks `busy` and `outcome`, then refreshes the page's server data. `TxOutcome` renders the result with a transaction link. | `EventActions`, `OrganizerPanel` |
| `app/components/wallet/useUsdcBalance.ts`         | Client | `useUsdcBalance(address)`: the wallet's USDC balance in stroops, re-read after every confirmed transaction. `null` while unknown.                                       | `ConnectButton`, `EventActions`  |
| `app/components/wallet/useUnsavedChangesGuard.ts` | Client | `useUnsavedChangesGuard(dirty)`: asks before leaving the page (reload, close, in-app links) while a form has unsaved input.                                             | `OrganizerPanel`                 |
| `app/components/wallet/styles.ts`                 | Shared | Tailwind class strings `inputClass`, `buttonClass` and `panelClass`, so every wallet form looks the same. Use them in new forms.                                        | Every wallet panel               |

## Keeping this list current

`scripts/contributor-docs.test.ts` fails when a file under `app/components/` is missing from this page, or when this page lists a file that no longer exists. When you add, rename or remove a component, update the table in the same PR.
