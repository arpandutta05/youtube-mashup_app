// Fit a beat grid to recent transients. Reward consecutive beats and reject
// weak phase agreement instead of guessing a tempo from a single interval.
export function estimate(hits) {
  if (hits.length < 6 || hits.at(-1) - hits[0] < 2.4) return null;
  let best = null;
  for (let bpm = 60; bpm <= 200; bpm++) {
    const period = 60 / bpm;
    let x = 0,
      y = 0;
    for (const t of hits) {
      const angle = (t * 2 * Math.PI) / period;
      x += Math.cos(angle);
      y += Math.sin(angle);
    }
    const phase = (Math.atan2(y, x) * period) / (2 * Math.PI);
    const matched = hits
      .map((t) => Math.round((t - phase) / period))
      .filter(
        (n, i) =>
          Math.abs(hits[i] - phase - n * period) <
          Math.min(0.065, period * 0.14),
      );
    if (matched.length < 5) continue;
    const coverage = matched.length / (matched.at(-1) - matched[0] + 1);
    const agreement = matched.length / hits.length;
    const score =
      0.45 * coverage +
      0.35 * agreement +
      (0.2 * Math.hypot(x, y)) / hits.length;
    if (
      coverage >= 0.62 &&
      agreement >= 0.55 &&
      score > 0.68 &&
      score > (best?.score || 0)
    )
      best = { bpm, phase, period, score };
  }
  return best;
}
