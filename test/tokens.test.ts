import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { contrast } from "../src/contrast.ts";
import { readThemes, topLevelRules } from "../src/css-themes.ts";

const css = readFileSync(new URL("../css/tokens.css", import.meta.url), "utf8");
const themes = readThemes(css);

const THEMES = ["default-light", "default-dark", "latte", "frappe", "macchiato", "mocha"];
/** shadcn/ui の名前（DESIGN.md 1.2） */
const SHADCN_TOKENS = [
  "--background", "--foreground",
  "--card", "--card-foreground", "--popover", "--popover-foreground",
  "--primary", "--primary-foreground", "--secondary", "--secondary-foreground",
  "--muted", "--muted-foreground", "--accent", "--accent-foreground",
  "--destructive", "--border", "--input", "--ring",
  "--warning", "--warning-foreground",
];
/** shadcn に無いもの（今は残す） */
const EXTRA_TOKENS = [
  "--success", "--bg-selected", "--fg-faint", "--danger-fg", "--toast-bg", "--toast-fg",
  "--scrim", "--shadow-sm", "--shadow-md", "--shadow-lg",
  "--accent-soft", "--on-media",
];
/** 旧い名前 → 新しい名前（v1.0.0 で消す別名。--accent は意味が変わったので無い） */
const ALIASES: Array<[old: string, now: string]> = [
  ["--bg", "--background"],
  ["--bg-raised", "--card"],
  ["--bg-sunken", "--muted"],
  ["--bg-hover", "--accent"],
  ["--fg", "--foreground"],
  ["--fg-muted", "--muted-foreground"],
  ["--accent-fg", "--primary-foreground"],
  ["--danger", "--destructive"],
];

test("6 テーマのすべてが色のトークンをそろえる", () => {
  for (const theme of THEMES) {
    const tokens = themes.get(theme);
    assert.ok(tokens, `${theme} がない`);
    for (const name of [...SHADCN_TOKENS, ...EXTRA_TOKENS]) assert.ok(tokens.has(name), `${theme} に ${name} がない`);
  }
});

test("角丸は --radius から計算する（shadcn と同じ）", () => {
  const root = topLevelRules(css).find((r) => r.selector === ":root");
  assert.ok(root);
  const decls = new Map([...root.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  assert.equal(decls.get("--radius"), "0.625rem");
  assert.equal(decls.get("--radius-sm"), "calc(var(--radius) * 0.6)");
  assert.equal(decls.get("--radius-md"), "calc(var(--radius) * 0.8)");
  assert.equal(decls.get("--radius-lg"), "var(--radius)");
  assert.equal(decls.get("--radius-xl"), "calc(var(--radius) * 1.4)");
  assert.equal(decls.get("--radius-full"), "999px");
});

/** var(--x) を同じテーマの値でたどる */
function resolve(tokens: Map<string, string>, value: string): string {
  for (let i = 0; i < 10; i++) {
    const m = /^var\((--[\w-]+)\)$/.exec(value);
    if (m === null) return value;
    const next = tokens.get(m[1]);
    assert.ok(next !== undefined, `${m[1]} がない`);
    value = next;
  }
  throw new Error(`var をたどりきれない: ${value}`);
}

test("旧い名前の別名は、新しい名前と同じ値になる", () => {
  for (const theme of THEMES) {
    const t = themes.get(theme)!;
    for (const [old, now] of ALIASES) {
      assert.equal(t.get(old), `var(${now})`, `${theme}: ${old}`);
      assert.equal(resolve(t, t.get(old)!), t.get(now), `${theme}: ${old}`);
    }
  }
});

test("--accent は shadcn の意味（hover の地）で、主の色は --primary", () => {
  for (const theme of THEMES) {
    const t = themes.get(theme)!;
    assert.equal(t.get("--accent"), t.get("--secondary"), theme);
    assert.notEqual(t.get("--accent"), t.get("--primary"), theme);
    assert.equal(t.get("--ring"), t.get("--primary"), theme);
  }
});

const fg = (on: string, bgs: string[], min: number) => bgs.map((bg) => [on, bg, min] as [string, string, number]);

/** DESIGN.md 1.9 の表（標準テーマで満たす） */
const PAIRS: Array<[fg: string, bg: string, min: number]> = [
  ...fg("--foreground", ["--background", "--card", "--muted", "--accent", "--bg-selected"], 4.5),
  ...fg("--muted-foreground", ["--background", "--card", "--muted", "--accent"], 4.5),
  ["--card-foreground", "--card", 4.5],
  ["--popover-foreground", "--popover", 4.5],
  ["--primary-foreground", "--primary", 4.5],
  ["--secondary-foreground", "--secondary", 4.5],
  ["--accent-foreground", "--accent", 4.5],
  ["--warning-foreground", "--warning", 4.5],
  ...fg("--destructive", ["--background", "--card"], 4.5),
  ["--danger-fg", "--destructive", 4.5],
  ...fg("--primary", ["--background"], 3),
  ...fg("--success", ["--background"], 3),
  ...fg("--warning", ["--background"], 3),
  ["--toast-fg", "--toast-bg", 4.5],
];

for (const theme of ["default-light", "default-dark"]) {
  test(`${theme} は DESIGN.md 1.9 のコントラストを満たす`, () => {
    const t = themes.get(theme)!;
    for (const [fg, bg, min] of PAIRS) {
      const ratio = contrast(t.get(fg)!, t.get(bg)!);
      assert.ok(ratio >= min, `${theme}: ${fg} on ${bg} = ${ratio.toFixed(2)}（${min} 未満）`);
    }
  });
}

test("css・src・gallery は旧い名前を読まない（別名はアプリのためだけ）", () => {
  const old = new RegExp(`var\\((${ALIASES.map(([o]) => o).join("|")})\\)`);
  const files = [
    ...["css", "src", "gallery"].flatMap((dir) =>
      readdirSync(new URL(`../${dir}/`, import.meta.url)).map((f) => `${dir}/${f}`)),
  ];
  for (const file of files) {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    for (const [i, line] of text.split("\n").entries()) {
      // 別名の宣言（--bg: var(--background)）は除く
      if (/^\s*--[\w-]+\s*:/.test(line) && file === "css/tokens.css") continue;
      assert.doesNotMatch(line, old, `${file}:${i + 1}`);
      assert.doesNotMatch(line, /["']--bg["']/, `${file}:${i + 1}`);
    }
  }
});

test("default-light は data-theme の無い文書の既定も兼ねる", () => {
  assert.match(css, /:root:not\(\[data-theme\]\),\s*\[data-theme="default-light"\]\s*\{/);
});

test("[data-theme] 単独の規則（全テーマへの宣言）は最後にある", () => {
  const rules = topLevelRules(css);
  const last = rules[rules.length - 1].selector.split(",").map((s) => s.trim());
  assert.ok(last.includes("[data-theme]"));
});
