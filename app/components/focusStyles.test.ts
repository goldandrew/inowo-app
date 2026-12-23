import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buttonClass, inputClass } from "./wallet/styles";

const APP_DIR = join(__dirname, "..");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

describe("keyboard focus styles", () => {
  it("gives the shared button and input styles an explicit focus-visible indicator", () => {
    expect(buttonClass).toMatch(/focus-visible:outline-2\b/);
    expect(inputClass).toMatch(/focus-visible:ring-2\b/);
  });

  it("never removes the focus outline without a focus-visible replacement", () => {
    const offenders = sourceFiles(APP_DIR).flatMap((file) =>
      (readFileSync(file, "utf8").match(/"[^"\n]*outline-none[^"\n]*"/g) ?? [])
        .filter((cls) => !/focus-visible:(ring|outline)-/.test(cls))
        .map((cls) => `${file}: ${cls}`)
    );
    expect(offenders).toEqual([]);
  });

  it("defines a global focus-visible fallback for every interactive element", () => {
    const css = readFileSync(join(APP_DIR, "globals.css"), "utf8");
    expect(css).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid/);
  });
});
