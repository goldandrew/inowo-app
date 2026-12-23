import { Networks } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import {
  CONTRACT_ERRORS,
  distinctSponsors,
  friendlyError,
  isMainnet,
  memoBytes,
  networkLabel,
  parseUsdc,
  isStellarAddress,
} from "./contract";

describe("networkLabel / isMainnet", () => {
  it.each([
    [Networks.TESTNET, "Testnet", false],
    [Networks.PUBLIC, "Mainnet", true],
    [Networks.FUTURENET, "Futurenet", false],
    ["Standalone Network ; February 2017", "Custom network", false],
  ])("labels %s as %s", (passphrase, label, mainnet) => {
    expect(networkLabel(passphrase)).toBe(label);
    expect(isMainnet(passphrase)).toBe(mainnet);
  });

  it("defaults to the configured network, which is testnet unless the env var says otherwise", () => {
    expect(networkLabel()).toBe("Testnet");
    expect(isMainnet()).toBe(false);
  });
});

describe("distinctSponsors", () => {
  it("lists each sponsor once, in order of first contribution", () => {
    const sponsorships = ["GB", "GA", "GB", "GC", "GA"].map((sponsor) => ({ sponsor }));
    expect(distinctSponsors(sponsorships)).toEqual(["GB", "GA", "GC"]);
  });

  it("returns an empty list when there are no sponsorships", () => {
    expect(distinctSponsors([])).toEqual([]);
  });
});

describe("memoBytes", () => {
  it("counts multi-byte UTF-8 characters by byte length, not JS string length", () => {
    const memo = "héllo 🌍";
    expect(memo.length).toBe(8);
    expect(memoBytes(memo)).toBe(new TextEncoder().encode(memo).length);
    expect(memoBytes(memo)).toBe(11);
  });
});

describe("friendlyError", () => {
  it("maps every known contract error code to its CONTRACT_ERRORS message", () => {
    for (const [code, message] of Object.entries(CONTRACT_ERRORS)) {
      expect(friendlyError(new Error(`Error(Contract, #${code})`))).toBe(message);
    }
  });

  it("falls back to a generic message for an unrecognised error code", () => {
    const message = friendlyError(new Error("Error(Contract, #999)"));
    expect(message).toBe("The contract rejected this (error 999).");
    expect(message).not.toContain("undefined");
  });
});

describe("parseUsdc round-trip", () => {
  it("round-trips whole numbers", () => {
    const original = "10000000";
    const usdc = parseUsdc(original);
    expect(parseUsdc(usdc)).toBe("10000000");
  });
  it("round-trips fractional amounts", () => {
    const original = "15500000";
    const usdc = parseUsdc(original);
    expect(parseUsdc(usdc)).toBe("15500000");
  });
  it("round-trips amounts with 7 decimal places", () => {
    const original = "12345678";
    const usdc = parseUsdc(original);
    expect(parseUsdc(usdc)).toBe("12345678");
  });
});

describe("isStellarAddress", () => {
  it("accepts a valid address", () => {
    expect(isStellarAddress("GABCDEFGHIJKLMNOPQRSTUVWXYZ234567ABCDEFGHIJKLMNOPQRSTUV")).toBe(true);
  });
  it("rejects an address with bad checksum", () => {
    expect(isStellarAddress("GBRPYHIL2CI537KXVHBV4Z6G7MXNGSQXN4F2XGJFFHJ3KJV3J4WKZQQQ")).toBe(
      false
    );
  });
  it("rejects an address that is too short", () => {
    expect(isStellarAddress("GBRPYHIL2CI537KXV")).toBe(false);
  });
  it("rejects an empty string", () => {
    expect(isStellarAddress("")).toBe(false);
  });
});
