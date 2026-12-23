import Link from "next/link";
import { isMainnet, networkLabel } from "../lib/contract";
import ConnectButton from "./wallet/ConnectButton";

export default function Nav() {
  return (
    <nav className="border-b border-white/10 px-4 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        <Link href="/" className="font-bold text-lg tracking-tight shrink-0">
          Inowo
        </Link>
        <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide">
          <Link
            href="/events"
            className="text-sm text-slate-400 hover:text-white transition-colors whitespace-nowrap"
          >
            Events
          </Link>
          <Link
            href="/organizers"
            className="hidden sm:inline text-sm text-slate-400 hover:text-white transition-colors whitespace-nowrap"
          >
            Organizers
          </Link>
          <Link
            href="/dashboard"
            className="hidden sm:inline text-sm text-slate-400 hover:text-white transition-colors whitespace-nowrap"
          >
            Dashboard
          </Link>
          <Link
            href="/activity"
            className="hidden md:inline text-sm text-slate-400 hover:text-white transition-colors whitespace-nowrap"
          >
            Activity
          </Link>
          <Link
            href="/status"
            className="hidden md:inline text-sm text-slate-400 hover:text-white transition-colors whitespace-nowrap"
          >
            Status
          </Link>
          <Link
            href="/tickets"
            className="hidden sm:inline text-sm text-slate-400 hover:text-white transition-colors whitespace-nowrap"
          >
            My Tickets
          </Link>
          <a
            href="https://github.com/inowo-labs/inowo-Contract"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View project on GitHub (opens in new tab)"
            className="hidden sm:inline text-sm text-slate-400 hover:text-white transition-colors whitespace-nowrap"
          >
            GitHub ↗
          </a>
          <span
            aria-label={`Network: ${networkLabel()}`}
            className={`hidden sm:inline rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0 ${
              isMainnet()
                ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                : "border-amber-400/30 bg-amber-400/10 text-amber-100"
            }`}
          >
            {networkLabel()}
          </span>
          <div className="shrink-0">
            <ConnectButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
