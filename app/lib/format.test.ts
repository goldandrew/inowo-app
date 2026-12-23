import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDateTimeFromUnix,
  formatRelativeTime,
  shortAddress,
  shortHash,
  formatUsdc,
  percent,
} from "./format";
describe("date formatters", () => {
  it("preserves date-only formatting", () => expect(formatDate(0)).toBe("Jan 1, 1970"));
  it("includes date and time for Unix seconds", () => {
    expect(formatDateTimeFromUnix(0)).toContain("Jan 1, 1970");
    expect(formatDateTimeFromUnix(0)).toMatch(/12:00\s*AM/);
  });
  it.each([
    ["2024-01-01T11:59:00.000Z", "1 minute ago"],
    ["2024-01-01T10:00:00.000Z", "2 hours ago"],
    ["2023-12-29T12:00:00.000Z", "3 days ago"],
  ])("formats relative time", (date, expected) =>
    expect(formatRelativeTime(date, Date.parse("2024-01-01T12:00:00.000Z"))).toBe(expected)
  );
  it("supports future dates and invalid input", () => {
    expect(
      formatRelativeTime("2024-01-01T12:01:00.000Z", Date.parse("2024-01-01T12:00:00.000Z"))
    ).toBe("in 1 minute");
    expect(formatRelativeTime("invalid")).toBe("Unknown time");
  });
});

describe("shortAddress", () => {
  it("produces the expected truncated format", () => {
    expect(shortAddress("GABCDEFGHIJKLMNOPQRSTUVWXYZ234567ABCDEFGHIJKLMNOPQRSTUV")).toBe(
      "GABC…STUV"
    );
  });
});

describe("shortHash", () => {
  it("produces the expected truncated format", () => {
    expect(shortHash("0123456789abcdef0123456789abcdef")).toBe("01234567…89abcdef");
  });
});

describe("formatUsdc", () => {
  it("formats whole numbers", () => {
    expect(formatUsdc("10000000")).toBe("1 USDC");
  });
  it("formats fractional amounts", () => {
    expect(formatUsdc("15000000")).toBe("1.5 USDC");
  });
  it("formats zero correctly", () => {
    expect(formatUsdc("0")).toBe("0 USDC");
  });
});

describe("percent", () => {
  it("clamps below 0", () => {
    expect(percent(0, 100)).toBe(0);
  });
  it("clamps above 100", () => {
    expect(percent(150, 100)).toBe(100);
  });
  it("handles part = 0", () => {
    expect(percent(0, 100)).toBe(0);
  });
});
