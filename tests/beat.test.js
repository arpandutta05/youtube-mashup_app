import test from "node:test";
import assert from "node:assert/strict";
import { estimate } from "../lib/beat.js";
for (const bpm of [60, 83, 100, 120, 145, 180, 200])
  test("beat grid " + bpm, () => {
    const hits = Array.from(
      { length: 14 },
      (_, i) => 0.34 + (i * 60) / bpm + 0.008 * Math.sin(i),
    );
    const result = estimate(hits);
    assert.ok(Math.abs(result.bpm - bpm) <= 1);
    assert.ok(
      Math.abs(
        Math.sin((Math.PI * (hits.at(-1) - result.phase)) / result.period),
      ) < 0.2,
    );
  });
test("insufficient evidence", () =>
  assert.equal(estimate([0.1, 0.3, 0.7]), null));
