import { fit } from "./rhythm.js";
export { estimate } from "./estimate.js";
export function listen(ctx, stream, finish, progress) {
  const source = ctx.createMediaStreamSource(stream),
    analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0;
  source.connect(analyser);
  const spectrum = new Float32Array(analyser.frequencyBinCount);
  const previous = new Float32Array(spectrum.length);
  const start = ctx.currentTime,
    hits = [];
  let avg = 0,
    last = -1,
    lastUpdate = -1;
  const timer = setInterval(() => {
    const now = ctx.currentTime;
    analyser.getFloatFrequencyData(spectrum);
    let flux = 0,
      low = 0;
    for (
      let i = 1;
      i < spectrum.length && (i * ctx.sampleRate) / analyser.fftSize < 4000;
      i++
    ) {
      const energy = 10 ** (spectrum[i] / 20);
      if ((i * ctx.sampleRate) / analyser.fftSize < 220)
        low += 4 * Math.max(0, energy - previous[i]);
      flux +=
        Math.max(0, energy - previous[i]) *
        ((i * ctx.sampleRate) / analyser.fftSize < 220 ? 4 : 1);
      previous[i] = energy;
    }
    const peak = flux > Math.max(0.012, avg * 2.65);
    avg = 0.94 * avg + 0.06 * flux;
    if (peak && now - last > 0.14 && now - start > 0.2) {
      last = now;
      hits.push({
        time: now - analyser.fftSize / (2 * ctx.sampleRate),
        bass: low > flux * 0.55,
        strength: flux,
      });
      const result = fit(hits);
      if (result && now - start >= 6.5) {
        const slots = Array.from({ length: 8 }, () => []);
        for (const h of hits) {
          const index = (2 * (h.time - result.phase)) / result.period;
          if (Math.abs(index - Math.round(index)) < 0.18)
            slots[((Math.round(index) % 8) + 8) % 8].push(h);
        }
        const rhythm = slots.map((group) =>
          group.length < 2
            ? null
            : group.filter((h) => h.bass).length >= group.length / 2
              ? 0
              : 13,
        );
        if (rhythm.some((v) => v !== null))
          return finish({ ...result, rhythm });
      }
    }
    if (now - start >= 14) return finish(null);
    if (now - lastUpdate > 0.35) {
      lastUpdate = now;
      progress(hits.length);
    }
  }, 12);
  return () => {
    clearInterval(timer);
    source.disconnect();
    analyser.disconnect();
  };
}
