import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

/** The commands CI runs, in the order a contributor should run them before opening a PR. */
const VERIFICATION_COMMANDS = [
  "npm run format:check",
  "npx tsc --noEmit",
  "npm test",
  "npm run check:routes",
  "npm run lint",
  "npm run build",
];

/** GitHub only lists a Markdown issue template in the picker if its front matter has these keys. */
function frontMatter(source: string): Record<string, string> {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  return Object.fromEntries(
    match[1]
      .split(/\r?\n/)
      .map((line) => line.match(/^([\w-]+):\s*(.*)$/))
      .filter((m): m is RegExpMatchArray => m !== null)
      .map(([, key, value]) => [key, value.trim()])
  );
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

describe("pull request template (#104)", () => {
  const path = ".github/PULL_REQUEST_TEMPLATE.md";

  it("exists where GitHub looks for it", () => {
    expect(existsSync(join(ROOT, path))).toBe(true);
  });

  it("has a 'Closes #' line", () => {
    expect(read(path)).toMatch(/^Closes #/m);
  });

  it.each(VERIFICATION_COMMANDS)("has an unchecked checkbox for `%s`", (command) => {
    const checkbox = new RegExp(
      `^- \\[ \\] .*\`${command.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\``,
      "m"
    );
    expect(read(path)).toMatch(checkbox);
  });
});

describe("issue templates (#105)", () => {
  it.each(["bug_report.md", "feature_request.md"])(
    "%s has the front matter GitHub needs to show it in the picker",
    (file) => {
      const path = `.github/ISSUE_TEMPLATE/${file}`;
      expect(existsSync(join(ROOT, path)), `${path} should exist`).toBe(true);
      const meta = frontMatter(read(path));
      expect(meta.name, "name").toBeTruthy();
      expect(meta.about, "about").toBeTruthy();
    }
  );

  it("the bug report asks for reproduction steps, expected and actual behaviour, and environment", () => {
    const body = read(".github/ISSUE_TEMPLATE/bug_report.md");
    for (const heading of [
      "Steps to reproduce",
      "Expected behaviour",
      "Actual behaviour",
      "Environment",
    ]) {
      expect(body).toContain(`## ${heading}`);
    }
  });

  it("the feature request asks for the problem, the proposal, and alternatives", () => {
    const body = read(".github/ISSUE_TEMPLATE/feature_request.md");
    for (const heading of ["Problem", "Proposed solution", "Alternatives considered"]) {
      expect(body).toContain(`## ${heading}`);
    }
  });
});

describe("component inventory (#107)", () => {
  const path = "docs/COMPONENTS.md";
  const components = sourceFiles(join(ROOT, "app/components")).map((file) =>
    relative(ROOT, file).replaceAll("\\", "/")
  );

  it("exists and is linked from the README", () => {
    expect(existsSync(join(ROOT, path))).toBe(true);
    expect(read("README.md")).toContain("](./docs/COMPONENTS.md)");
  });

  it.each(components)("lists %s", (file) => {
    expect(read(path)).toContain(`\`${file}\``);
  });

  it("lists nothing that no longer exists", () => {
    const listed = [...read(path).matchAll(/`(app\/components\/[^`]+\.tsx?)`/g)].map((m) => m[1]);
    expect(listed.length).toBeGreaterThan(0);
    for (const file of listed) {
      expect(existsSync(join(ROOT, file)), `${file} is listed but does not exist`).toBe(true);
    }
  });
});

describe("CONTRIBUTING.md (#106)", () => {
  const path = "CONTRIBUTING.md";

  it("exists and is linked from the README", () => {
    expect(existsSync(join(ROOT, path))).toBe(true);
    expect(read("README.md")).toContain("](./CONTRIBUTING.md)");
  });

  it("explains the server/client component split", () => {
    const body = read(path);
    expect(body).toContain('"use client"');
    expect(body).toMatch(/server component/i);
    expect(body).toMatch(/client component/i);
  });

  it("explains useWallet and useTransaction", () => {
    const body = read(path);
    expect(body).toContain("useWallet");
    expect(body).toContain("useTransaction");
    expect(body).toContain("WalletProvider");
  });

  it.each(VERIFICATION_COMMANDS)("lists `%s` in the verification bar", (command) => {
    expect(read(path)).toContain(command);
  });
});
