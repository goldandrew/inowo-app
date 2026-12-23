import type { EventStatus } from "../lib/types";

const styles: Record<EventStatus, string> = {
  Active: "bg-emerald-950/60 text-emerald-300 border-emerald-700/60",
  Ended: "bg-slate-800 text-slate-200 border-slate-600",
  Cancelled: "bg-red-950/60 text-red-300 border-red-700/60",
};

export default function StatusBadge({ status }: { status: EventStatus }) {
  return (
    <span className={`shrink-0 text-xs border px-2 py-0.5 rounded-full ${styles[status]}`}>
      {status}
    </span>
  );
}
