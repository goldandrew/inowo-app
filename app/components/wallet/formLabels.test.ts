import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const WALLET_DIR = join(process.cwd(), "app/components/wallet");

/** #69: every input in wallet forms must be addressable by a label or aria-label. */
function inputsWithoutAccessibleName(source: string): number {
  const matches = source.match(/<input\b[^>]*>/g) ?? [];
  return matches.filter(
    (tag) => !/\bid=/.test(tag) && !/aria-label=/.test(tag) && !/aria-labelledby=/.test(tag)
  ).length;
}

describe("wallet form labels (#69)", () => {
  it("has no input relying on a placeholder as its only label", () => {
    const files = readdirSync(WALLET_DIR).filter(
      (f) => f.endsWith(".tsx") && !f.includes(".test.")
    );
    for (const file of files) {
      const source = readFileSync(join(WALLET_DIR, file), "utf8");
      expect(inputsWithoutAccessibleName(source), file).toBe(0);
    }
  });
});
