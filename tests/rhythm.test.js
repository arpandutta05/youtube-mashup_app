import test from "node:test";
import assert from "node:assert/strict";
import { attacks, fit, accompaniment } from "../lib/rhythm.js";
test("silence, short bursts and irregular clicks do not trigger a groove", () => {
  assert.deepEqual(attacks(new Float32Array(160000), 16000), []);
  for (const times of [
    [0, 0.5, 1, 1.5, 2, 2.5],
    [
      0.1, 0.31, 0.87, 1.65, 1.91, 2.54, 3.22, 3.48, 4.1, 4.91, 5.16, 5.98,
      6.11, 6.98, 7.16,
    ],
  ])
    assert.equal(
      fit(times.map((time) => ({ time, strength: 1, bass: true }))),
      null,
    );
});
test("syncopated accents follow the actual attacks and respect a break", () => {
  const rate = 16000,
    pcm = new Float32Array(rate * 22);
  for (let beat = 0; beat < 44; beat++) {
    if (beat >= 16 && beat < 24) continue;
    for (const [offset, hz, amp] of [
      [0, 95, 0.7],
      [0.25, 2800, 0.15],
    ]) {
      for (let n = 0; n < 1600; n++)
        pcm[(beat * 0.5 + offset) * rate + n] +=
          amp * Math.sin((n * 2 * Math.PI * hz) / rate) * Math.exp(-n / 410);
    }
  }
  const notes = accompaniment(attacks(pcm, rate));
  assert.ok(notes.length >= 50);
  assert.ok(notes.every((n) => n.bpm === 120 && (n.time < 8 || n.time >= 12)));
  assert.deepEqual([...new Set(notes.map((n) => n.voice))], [0, 13]);
});

test("quiet right-channel bass under continuous louder instruments", () => {
  const rate = 44100;
  const left = new Float32Array(rate * 16),
    right = new Float32Array(left.length);
  for (let i = 0; i < left.length; i++) {
    const t = i / rate;
    left[i] = 0.4 * Math.sin(2 * Math.PI * 880 * t);
    right[i] =
      left[i] +
      0.08 * Math.sin(2 * Math.PI * 62 * t) * Math.exp(-18 * (t % 0.5));
  }
  const notes = accompaniment(attacks(left, rate, right));
  assert.ok(notes.filter((n) => n.bass).length >= 28);
  assert.equal(notes[0].bpm, 120);
  assert.equal(accompaniment(attacks(left, rate)).length, 0);
});
test("syncopated bass extras do not hide the underlying pulse", () => {
  const points = [];
  for (let i = 0; i < 28; i++) {
    points.push({ time: i * 0.5, strength: 0.1, bass: true });
    if (i % 3 !== 0)
      points.push({ time: i * 0.5 + 0.25, strength: 0.1, bass: true });
  }
  const notes = accompaniment(points);
  assert.ok(notes.length >= 28);
  assert.ok(notes.every((n) => n.bpm === 120));
});
