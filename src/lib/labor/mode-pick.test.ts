import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pickMode, sessionAtLoad } from "./engine.ts";
import type { Session } from "./types.ts";

function session(over: Partial<Session> = {}): Session {
  return {
    laborStartedAt: null,
    practiceOnly: false,
    falseAlarm: false,
    phaseResetAt: null,
    leftHomeAt: null,
    arrivedAt: null,
    bagsByDoor: false,
    bagsInCar: false,
    batteryWarnedAt: null,
    birthAt: null,
    ...over,
  };
}

const on = { practiceDefault: true };

// What the app does: the saved session goes through JSON (localStorage), then
// sessionAtLoad runs once on the next load.
function reload(saved: Session, settings: { practiceDefault: boolean }): Session {
  return sessionAtLoad(JSON.parse(JSON.stringify(saved)) as Session, settings);
}

describe("an explicit Labor pick survives a reload", () => {
  it("Practice as default on, Labor picked, no wave logged: still Labor after a reload", () => {
    const picked = pickMode(session({ practiceOnly: true }), false);
    assert.equal(picked.practiceOnly, false);
    assert.equal(picked.laborPicked, true);
    const out = reload(picked, on);
    assert.equal(out.practiceOnly, false);
    assert.equal(out.laborStartedAt, null);
  });

  it("stays Labor across several reloads", () => {
    let saved = pickMode(session(), false);
    for (let i = 0; i < 3; i++) saved = reload(saved, on);
    assert.equal(saved.practiceOnly, false);
  });

  it("picking Practice afterwards forgets the Labor pick", () => {
    const labor = pickMode(session(), false);
    const practice = pickMode(labor, true);
    assert.equal(practice.practiceOnly, true);
    assert.equal(practice.laborPicked, false);
    assert.equal(reload(practice, { practiceDefault: false }).practiceOnly, true);
  });

  it("does not mutate the session it is given", () => {
    const saved = Object.freeze(session());
    pickMode(saved, false);
    assert.equal(saved.laborPicked, undefined);
  });
});

describe("with no pick, Practice stays the default", () => {
  it("Practice as default on and nothing picked: a reload starts in Practice", () => {
    assert.equal(reload(session(), on).practiceOnly, true);
  });

  it("a log saved before the pick existed (no laborPicked field) starts in Practice", () => {
    const legacy = session();
    assert.equal("laborPicked" in legacy, false);
    assert.equal(reload(legacy, on).practiceOnly, true);
  });

  it("a pick that was cleared (laborPicked false) starts in Practice", () => {
    assert.equal(reload(session({ laborPicked: false }), on).practiceOnly, true);
  });

  it("Practice as default off: the saved mode is left alone either way", () => {
    const off = { practiceDefault: false };
    assert.equal(reload(session(), off).practiceOnly, false);
    assert.equal(reload(session({ practiceOnly: true }), off).practiceOnly, true);
  });
});
