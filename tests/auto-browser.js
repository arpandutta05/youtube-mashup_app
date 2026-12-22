import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 120));
  });
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const c = new AudioContext();
      await c.resume();
      const dest = c.createMediaStreamDestination();
      window.track = dest.stream.getAudioTracks()[0];
      for (let i = 0; i < 25; i++) {
        const oscillator = c.createOscillator(),
          gain = c.createGain(),
          time = c.currentTime + 0.4 + i * 0.5;
        oscillator.frequency.value = 105;
        gain.gain.setValueAtTime(0.7, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
        oscillator.connect(gain).connect(dest);
        oscillator.start(time);
        oscillator.stop(time + 0.1);
      }
      return dest.stream;
    };
  });
  await page.goto("http://localhost:3000");
  await page.locator("#auto").waitFor();
  for (const width of [320, 360, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  }
  const button = page.getByRole("button", { name: /Detect & play/ });
  assert.ok(await button.isDisabled());
  const link = page.getByLabel("YouTube URL A");
  await link.fill("https://youtu.be/M7lc1UVf-VE");
  await link.press("Enter");
  await page.getByLabel("Play A", { exact: true }).click();
  await button.click();
  await page.waitForTimeout(9500);
  console.log(await page.locator("#auto").innerText(), errors);
  assert.equal(await page.evaluate(() => window.track.readyState), "ended");
  assert.match(
    await page.locator("#auto").innerText(),
    /Detected 1(19|20|21) BPM/,
  );
  assert.equal(await page.locator(".sequence .on").count(), 1);
  await page.getByText("Stop accompaniment", { exact: true }).click();
  await page.locator('nav a[href="#drums"]').click();
  await page.waitForTimeout(300);
  console.log(
    "Navigation",
    await page.locator("nav [aria-current]").innerText(),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
