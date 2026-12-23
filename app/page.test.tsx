// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "./page";

vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("./lib/api", () => ({ api: { stats: async () => null } }));
vi.mock("./components/Nav", () => ({ default: () => null }));

afterEach(cleanup);

describe("Home feature cards", () => {
  it("hides the decorative emoji icons from assistive tech without hiding the text", async () => {
    render(await Home());
    const headings = ["On-Chain Tickets", "Public Sponsorships"].map((name) =>
      screen.getByRole("heading", { name })
    );
    for (const heading of headings) {
      const icon = heading.previousElementSibling as HTMLElement;
      expect(icon.textContent).not.toBe("");
      expect(icon.getAttribute("aria-hidden")).toBe("true");
      expect(heading.closest("[aria-hidden]")).toBeNull();
    }
  });
});
