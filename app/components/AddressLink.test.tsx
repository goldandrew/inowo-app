import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AddressLink from "./AddressLink";
import * as formatLib from "../lib/format";

describe("AddressLink", () => {
  it("renders a shortened address and links to the correct Stellar Expert URL", () => {
    const address = "GABCDEFGHIJKLMNOPQRSTUVWXYZ234567ABCDEFGHIJKLMNOPQRSTUV";
    render(<AddressLink address={address} />);
    
    const link = screen.getByRole("link");
    expect(link.textContent).toBe(formatLib.shortAddress(address));
    expect(link.getAttribute("href")).toBe(formatLib.accountUrl(address));
  });
});
