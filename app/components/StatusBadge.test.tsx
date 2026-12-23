// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import StatusBadge from "./StatusBadge";

afterEach(cleanup);

describe("StatusBadge", () => {
  it("renders the correct label for Active", () => {
    render(<StatusBadge status="Active" />);
    expect(screen.getByText("Active")).toBeTruthy();
  });

  it("renders the correct label for Ended", () => {
    render(<StatusBadge status="Ended" />);
    expect(screen.getByText("Ended")).toBeTruthy();
  });

  it("renders the correct label for Cancelled", () => {
    render(<StatusBadge status="Cancelled" />);
    expect(screen.getByText("Cancelled")).toBeTruthy();
  });
});
