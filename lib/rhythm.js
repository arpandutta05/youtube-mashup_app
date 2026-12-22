import { estimate } from "./estimate.js";

// Accumulate energy, not waveforms, so out-of-phase stereo kicks survive.
// Two low-pass stages isolate bass; remove subsonic drift before measuring it.
function measure(samples, rate, hop, bands) {
  const bassCut = 1 - Math.exp((-2 * Math.PI * 160) / rate);
  const rumbleCut = 1 - Math.exp((-2 * Math.PI * 28) / rate);
  let low = 0,
    smoothed = 0,
    rumble = 0,
    previous = 0;
  for (let frame = 0; frame < bands.low.length; frame++) {
    let lowEnergy = 0,
      total = 0,
      high = 0;
    for (let i = frame * hop; i < (frame + 1) * hop; i++) {
      const v = samples[i];
      low += bassCut * (v - low);
      smoothed += bassCut * (low - smoothed);
      rumble += rumbleCut * (smoothed - rumble);
      lowEnergy += (smoothed - rumble) ** 2;
      total += v * v;
      high += (v - previous) ** 2;
      previous = v;
    }
    bands.low[frame] += lowEnergy / hop;
    bands.all[frame] += total / hop;
    bands.high[frame] += high / hop;
  }
}

export function attacks(samples, rate, right = null) {
  const hop = Math.round(rate * 0.01);
  const frames = Math.floor(samples.length / hop);
  const bands = {
    low: new Float32Array(frames),
    all: new Float32Array(frames),
    high: new Float32Array(frames),
  };
  measure(samples, rate, hop, bands);
  if (right) measure(right, rate, hop, bands);
  const points = [];
  let bassFloor = 0,
    fullFloor = 0;
  for (let i = 0; i < frames; i++) {
    // Compare two adjacent 30 ms windows, independent of the mix level.
    let low = 0,
      oldLow = 0,
      all = 0,
      oldAll = 0,
      high = 0;
    for (let j = i; j > i - 3; j--) {
      low += bands.low[j] || 0;
      all += bands.all[j] || 0;
      high += bands.high[j] || 0;
      oldLow += bands.low[j - 3] || 0;
      oldAll += bands.all[j - 3] || 0;
    }
    const bassRise = Math.max(0, Math.sqrt(low / 3) - Math.sqrt(oldLow / 3));
    const rise = Math.max(0, Math.sqrt(all / 3) - Math.sqrt(oldAll / 3));
    const bass =
      bassRise > Math.max(0.0025, bassFloor * 3.2, Math.sqrt(low / 3) * 0.18) &&
      bassRise > rise * 0.25;
    const full =
      rise > Math.max(0.003, fullFloor * 3.2, Math.sqrt(all / 3) * 0.135);
    bassFloor += 0.055 * (bassRise - bassFloor);
    fullFloor += 0.055 * (rise - fullFloor);
    if (!bass && !full) continue;
    const point = {
      time: (Math.max(0, i - 2) * hop) / rate,
      strength: Math.max(rise, bassRise),
      bass,
      bright: high > all * 0.1,
    };
    const last = points.at(-1);
    if (!last || point.time - last.time > 0.105) points.push(point);
    else if (
      (bass && !last.bass) ||
      (bass === last.bass && point.strength > last.strength)
    )
      points[points.length - 1] = point;
  }
  return points;
}
export function fit(points) {
  if (points.length < 10) return null;
  const bass = points.filter((p) => p.bass);
  const median = points.map((p) => p.strength).sort((a, b) => a - b)[
    Math.floor(points.length / 2)
  ];
  const groups = [
    bass,
    points.filter((p) => p.strength >= median * 0.85),
    points,
  ];
  for (const group of groups) {
    if (group.length < 10 || group.at(-1).time - group[0].time < 4.2) continue;
    const result = estimate(group.map((p) => p.time));
    if (!result || result.score < 0.84) continue;
    const aligned = group.filter(
      (p) =>
        Math.abs(
          (p.time - result.phase) / result.period -
            Math.round((p.time - result.phase) / result.period),
        ) < 0.095,
    );
    if (aligned.length < 10 || aligned.length < group.length * 0.8) continue;
    const first = aligned[0].time;
    // Refine the period against actual onsets instead of rounding to whole BPM.
    const beats = aligned.map((p) =>
      Math.round((p.time - first) / result.period),
    );
    const mean = beats.reduce((a, b) => a + b, 0) / beats.length;
    const period =
      aligned.reduce(
        (sum, p, i) => sum + (beats[i] - mean) * (p.time - first),
        0,
      ) / beats.reduce((sum, b) => sum + (b - mean) ** 2, 0);
    const phase =
      aligned.reduce((sum, p, i) => sum + p.time - beats[i] * period, 0) /
      beats.length;
    if (
      aligned.some(
        (p, i) => Math.abs(p.time - phase - beats[i] * period) > 0.055,
      )
    )
      continue;
    return { period, phase, bpm: Math.round(60 / period) };
  }
  return null;
}

// A busy mix can contain strong offbeats. Find a repeated pulse among
// the bass peaks without requiring every accent to land on that pulse.
function localGrid(points) {
  const strict = fit(points);
  if (strict) return strict;
  const kicks = points.filter((p) => p.bass);
  if (kicks.length < 8) return null;
  let best = null;
  for (let bpm = 60; bpm <= 200; bpm++) {
    const period = 60 / bpm;
    const tolerance = Math.min(0.048, period * 0.09);
    for (const anchor of kicks.slice(0, 5)) {
      const aligned = kicks.filter((p) => {
        const offset = p.time - anchor.time;
        return (
          Math.abs(offset - Math.round(offset / period) * period) < tolerance
        );
      });
      if (aligned.length < 8 || aligned.length < kicks.length * 0.47) continue;
      const span = aligned.at(-1).time - aligned[0].time;
      const coverage = aligned.length / (1 + Math.round(span / period));
      if (span < 3.4 || coverage < 0.74) continue;
      const score = coverage * aligned.length;
      if (!best || score > best.score)
        best = { bpm, period, phase: anchor.time, score };
    }
  }
  return best;
}

export function accompaniment(points) {
  const notes = [];
  const byWindow = new Map();
  for (const point of points) {
    const block = Math.floor(point.time / 4);
    if (!byWindow.has(block)) {
      const nearby = points.filter(
        (p) => p.time >= block * 4 - 6 && p.time < block * 4 + 10,
      );
      byWindow.set(block, localGrid(nearby));
    }
    const grid = byWindow.get(block);
    if (!grid) continue;
    const eighth = (2 * (point.time - grid.phase)) / grid.period;
    if (Math.abs(eighth - Math.round(eighth)) > 0.18) continue;
    if (point.time - (notes.at(-1)?.time ?? -1) < 0.16) continue;
    notes.push({
      ...point,
      bpm: grid.bpm,
      voice: point.bass ? 0 : point.bright ? 13 : 4,
      gain: Math.min(0.43, 0.12 + point.strength),
    });
  }
  return notes;
}
