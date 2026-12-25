import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

// copy.ts imports a module without a file extension, which node cannot load,
// so this reads the source text instead.
const src = readFileSync(new URL("./copy.ts", import.meta.url), "utf8");

function patternBlock(id: string): string {
  const start = src.indexOf('"' + id + '": {');
  assert.ok(start >= 0, "pattern not found: " + id);
  return src.slice(start, src.indexOf("},", start));
}

describe("breathing pattern copy", () => {
  it("Light / accelerated: the cue and how-to match its description", () => {
    const block = patternBlock("low-and-low");
    assert.ok(block.includes('name: "Light / accelerated"'));
    assert.ok(block.includes("Shorter, lighter mouth breaths"));
    assert.ok(block.includes('cue: "Light and shallow. Don’t chase it."'));
    assert.ok(block.includes('how: "Small, light mouth breaths. Keep each one shallow."'));
    assert.ok(!/ooo|sss|voice|moan|hum\b/i.test(block), "sounds do not belong in this pattern");
  });
});
