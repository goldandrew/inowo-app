import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import Nav from "../../../components/Nav";
import BackButton from "../../../components/BackButton";
import CheckInPanel from "../../../components/wallet/CheckInPanel";
import { api, ApiError } from "../../../lib/api";

interface Props {
  params: Promise<{ id: string }>;
}

const U32_MAX = 0xffff_ffff;

function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return id <= U32_MAX ? id : null;
}

// Shared by generateMetadata and the page so the data is fetched once per request.
const loadCheckIn = cache(async (raw: string) => {
  const id = parseId(raw);
  if (id === null) notFound();
  try {
    const [event, tiers] = await Promise.all([api.event(id), api.tiers(id)]);
    return { event, tiers };
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { event } = await loadCheckIn((await params).id);
  return { title: `Check-in: ${event.name} | Inowo` };
}

export default async function CheckInPage({ params }: Props) {
  await connection();
  const { event, tiers } = await loadCheckIn((await params).id);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Nav />

      <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
        <BackButton label="Back to event" />

        <h1 className="text-2xl font-bold mb-1 wrap-anywhere">{event.name}</h1>
        <p className="text-slate-400 text-sm mb-8">Check-in</p>

        <CheckInPanel
          eventId={event.id}
          organizer={event.organizer}
          status={event.status}
          tierNames={tiers.map((t) => t.name)}
        />
      </div>
    </div>
  );
}
