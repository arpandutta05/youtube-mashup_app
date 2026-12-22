import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const source = await readFile(
    new URL("../lib/sounds.js", import.meta.url),
    "utf8",
  );
  const results = await page.evaluate(async (code) => {
    const url = URL.createObjectURL(
      new Blob([code], { type: "text/javascript" }),
    );
    const { synth, drums, fx } = await import(url);
    const results = [];
    for (const [i, name] of [...drums, ...fx].entries()) {
      const ctx = new OfflineAudioContext(1, 48000 * 3, 48000);
      const noise = ctx.createBuffer(1, 48000, 48000);
      const data = noise.getChannelData(0);
      for (let n = 0; n < data.length; n++) data[n] = Math.random() * 2 - 1;
      synth(
        {
          ctx,
          noise,
          settings: { Kit: "Acoustic", Pitch: 0, Duration: 1 },
          drumBus: ctx.destination,
          fxBus: ctx.destination,
          hits: new Set(),
          effects: new Set(),
        },
        i < 20 ? i : i - 20,
        i >= 20,
        0,
        1,
      );
      const signal = (await ctx.startRendering()).getChannelData(0);
      let power = 0,
        changes = 0;
      for (let n = 1; n < signal.length; n++) {
        power += signal[n] ** 2;
        if (signal[n - 1] * signal[n] < 0) changes++;
      }
      results.push({ name, power, changes });
    }
    URL.revokeObjectURL(url);
    return results;
  }, source);
  assert.equal(results.length, 55);
  assert.ok(results.every((x) => Number.isFinite(x.power) && x.power > 1));
  assert.equal(
    new Set(results.map((x) => x.power.toFixed(3) + "/" + x.changes)).size,
    55,
  );
  console.log(
    "55 non-silent voices with distinct measured energy and zero-crossing signatures",
  );
} finally {
  await browser.close();
}
