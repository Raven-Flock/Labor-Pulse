import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { averages, recomputeIntervals, sessionAtLoad } from "./engine.ts";
import type { Session, Wave } from "./types.ts";

function wave(start: number, isPractice: boolean, duration = 5_000): Wave {
  return {
    id: `w-${start}-${isPractice ? "practice" : "labor"}`,
    start,
    end: start + duration,
    duration,
    interval: null,
    intensity: null,
    note: "",
    position: null,
    breathPattern: null,
    peakOffset: null,
    isPractice,
  };
}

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

describe("recomputeIntervals never spans modes", () => {
  it("3 practice waves then 3 labor waves: the first labor wave has no interval", () => {
    // QA repro: practice 10 s apart, switch to Labor 8.6 s after the last
    // practice wave, then labor waves 15.6 s apart.
    const practice = [0, 10_000, 20_000].map((t) => wave(t, true));
    const labor = [28_600, 44_200, 59_800].map((t) => wave(t, false));
    // Shuffled on purpose: intervals must come from start times, not array order.
    const out = recomputeIntervals([...labor, ...practice].reverse());
    const byStart = new Map(out.map((w) => [w.start, w.interval]));
    assert.deepEqual(
      practice.map((w) => byStart.get(w.start)),
      [null, 10_000, 10_000],
    );
    assert.deepEqual(
      labor.map((w) => byStart.get(w.start)),
      [null, 15_600, 15_600],
    );
    // The nurse card and stats read the labor average: 15.6 s, not 13.3 s.
    const avg = averages(out, null, 60_000);
    assert.equal(avg.last60.count, 3);
    assert.equal(avg.last60.interval, 15_600);
    assert.equal(avg.last5.interval, 15_600);
  });

  it("measures from the previous wave of the same mode when modes interleave", () => {
    const out = recomputeIntervals([
      wave(0, false),
      wave(5_000, true),
      wave(20_000, false),
      wave(26_000, true),
    ]);
    assert.deepEqual(
      out.map((w) => w.interval),
      [null, null, 20_000, 21_000],
    );
  });

  it("is unchanged when every wave is the same mode", () => {
    for (const isPractice of [false, true]) {
      const out = recomputeIntervals(
        [150_000, 0, 60_000].map((t) => wave(t, isPractice)),
      );
      assert.deepEqual(
        out.map((w) => [w.start, w.interval]),
        [
          [0, null],
          [60_000, 60_000],
          [150_000, 90_000],
        ],
      );
    }
  });
});

describe("sessionAtLoad (Practice as default)", () => {
  it("leaves the saved session alone when the setting is off", () => {
    const saved = session();
    assert.deepEqual(sessionAtLoad(saved, { practiceDefault: false }), saved);
  });

  it("starts in Practice when the setting is on and labor has not started", () => {
    const saved = session();
    assert.deepEqual(
      sessionAtLoad(saved, { practiceDefault: true }),
      session({ practiceOnly: true }),
    );
  });

  it("never turns a started labor into Practice", () => {
    const saved = session({ laborStartedAt: 1_234 });
    const out = sessionAtLoad(saved, { practiceDefault: true });
    assert.equal(out.practiceOnly, false);
    assert.deepEqual(out, saved);
  });

  it("keeps a saved Practice choice when the setting is off", () => {
    const saved = session({ practiceOnly: true });
    assert.equal(sessionAtLoad(saved, { practiceDefault: false }).practiceOnly, true);
  });

  it("does not mutate the session it is given", () => {
    const saved = Object.freeze(session());
    sessionAtLoad(saved, { practiceDefault: true });
    assert.equal(saved.practiceOnly, false);
  });
});
