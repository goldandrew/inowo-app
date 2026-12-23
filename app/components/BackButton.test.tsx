import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import BackButton from "./BackButton";
import * as nextNavigation from "next/navigation";

vi.mock("next/navigation");

describe("BackButton", () => {
  it("renders with the given label and calls router.back() on click", () => {
    const mockRouter = { back: vi.fn() };
    vi.spyOn(nextNavigation, "useRouter").mockReturnValue(mockRouter as any);

    render(<BackButton label="Go Back" />);
    const button = screen.getByRole("button", { name: "Go Back" });
    expect(button).toBeInTheDocument();

    fireEvent.click(button);
    expect(mockRouter.back).toHaveBeenCalled();
  });
});
