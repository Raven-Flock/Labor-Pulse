import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";
import {
  PRIVACY_LINES,
  PRIVACY_MD,
  parseInline,
  parsePrivacy,
  plainText,
} from "./privacy-text.ts";

describe("privacy statement text", () => {
  it("is exactly Pastor's approved wording (change it only with Pastor and Sean)", () => {
    const sha = createHash("sha256").update(PRIVACY_MD).digest("hex");
    assert.equal(sha, "13d202386a929f810d3ace07c5aa69326f56828baf0376e9090223311ab2a56b");
  });

  it("keeps the facts the statement relies on", () => {
    const text = plainText();
    for (const needle of [
      "labor-pulse-v1",
      "fonts.googleapis.com",
      "fonts.gstatic.com",
      "maps.apple.com",
      "No cookies.",
      "No analytics.",
      "ravenflockstudio@gmail.com",
    ]) {
      assert.ok(text.includes(needle), "missing: " + needle);
    }
  });

  it("has no urgency, scarcity or sales wording", () => {
    const text = plainText().toLowerCase();
    for (const bad of ["limited time", "act now", "hurry", "only today", "donate"]) {
      assert.ok(!text.includes(bad), "found: " + bad);
    }
  });

  it("groups lines into headings, paragraphs and lists", () => {
    const blocks = parsePrivacy();
    const headings = blocks.filter((b) => b.kind === "h2").map((b) => (b as { text: string }).text);
    assert.deepEqual(headings, [
      "The short version",
      "What Labor Pulse stores, and where",
      "Cookies, analytics, ads, accounts",
      "Other services the app contacts",
      "Sharing",
      "Deleting your data",
      "Hosting",
      "Contact",
    ]);
    assert.equal(blocks.filter((b) => b.kind === "ul").length, 5);
    assert.equal(PRIVACY_LINES.length, PRIVACY_MD.split("\n").length);
  });

  it("parses bold and code runs and leaves other text alone", () => {
    assert.deepEqual(parseInline("a **b** `c` **`d`** e"), [
      { text: "a " },
      { text: "b", bold: true },
      { text: " " },
      { text: "c", code: true },
      { text: " " },
      { text: "d", bold: true, code: true },
      { text: " e" },
    ]);
  });
});
