import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.goto("http://localhost:3000");
  const rate = 16000,
    samples = rate * 18,
    data = Buffer.alloc(44 + 4 * samples);
  data.write("RIFF");
  data.writeUInt32LE(data.length - 8, 4);
  data.write("WAVEfmt ", 8);
  for (const [offset, value] of [
    [16, 16],
    [20, 1],
    [22, 2],
    [24, rate],
    [28, rate * 4],
    [32, 4],
    [34, 16],
    [40, samples * 4],
  ])
    data.writeUIntLE(value, offset, [20, 22, 32, 34].includes(offset) ? 2 : 4);
  data.write("data", 36);
  for (let i = 0; i < samples; i++) {
    const tone = 14000 * Math.sin((2 * Math.PI * 880 * i) / rate);
    data.writeInt16LE(Math.round(tone), 44 + i * 4);
    data.writeInt16LE(
      Math.round(
        tone +
          3400 *
            Math.sin((2 * Math.PI * 65 * i) / rate) *
            Math.exp(-(i % (rate / 2)) / 770),
      ),
      46 + i * 4,
    );
  }
  await page
    .locator("#auto input[type=file]")
    .setInputFiles({ name: "rhythm.wav", mimeType: "audio/wav", buffer: data });
  const status = page.getByText(/steady passage/);
  await status.waitFor();
  console.log(await status.textContent());
  assert.match(await status.textContent(), /120 BPM.*[1-9]\d+ bass hits/);
  assert.equal(
    await page.locator("footer a").first().getAttribute("href"),
    "https://arpandutta.vercel.app",
  );
  await page.getByLabel("Match drums to file").check();
  await page.locator("audio").evaluate((el) => el.play());
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForTimeout(1600);
  const elapsed = await page.locator("audio").evaluate((el) => el.currentTime);
  console.log("Elapsed after simulated tab hide", elapsed);
  assert.ok(elapsed > 1.7);
  await page.locator("audio").evaluate((el) => {
    el.currentTime = 10;
    el.pause();
  });
  await page.waitForTimeout(400);
  assert.equal(
    await page.locator("audio").evaluate((el) => el.currentTime),
    10,
  );
} finally {
  await browser.close();
}
