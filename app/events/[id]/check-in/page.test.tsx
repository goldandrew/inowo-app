// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { generateMetadata } from "./page";

const apiMocks = vi.hoisted(() => ({ event: vi.fn(), tiers: vi.fn() }));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));
vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));
vi.mock("../../../lib/api", () => ({ api: apiMocks, ApiError: class extends Error {} }));
vi.mock("../../../components/Nav", () => ({ default: () => null }));
vi.mock("../../../components/BackButton", () => ({ default: () => null }));
vi.mock("../../../components/wallet/CheckInPanel", () => ({ default: () => null }));

describe("CheckInPage metadata", () => {
  it("includes the event name so each event's check-in tab is distinguishable", async () => {
    apiMocks.event.mockResolvedValue({ id: 7, name: "Lagos Dev Fest" });
    const meta = await generateMetadata({ params: Promise.resolve({ id: "7" }) });
    expect(meta.title).toBe("Check-in: Lagos Dev Fest | Inowo");
  });
});
