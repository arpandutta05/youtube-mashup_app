import { chromium } from "playwright-core";
import { createServer } from "node:http";
import next from "next";
import assert from "node:assert/strict";
const app = next({ dev: false });
await app.prepare();
const server = createServer(app.getRequestHandler());
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url().slice(0, 90));
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.log("Console", m.text().slice(0, 130));
  });
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...args) {
      if (dest instanceof AudioDestinationNode) {
        const meter = this.context.createAnalyser();
        connect.call(this, meter);
        window.meter = meter;
        window.peak = 0;
        setInterval(() => {
          const a = new Float32Array(meter.fftSize);
          meter.getFloatTimeDomainData(a);
          window.peak = Math.max(window.peak, ...a);
        }, 10);
      }
      return connect.call(this, dest, ...args);
    };
  });
  await page.goto(url);
  await page.waitForTimeout(650);
  for (const width of [320, 360, 375, 390, 412, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      ...Array.from(document.querySelectorAll("button,section,.row"))
        .filter((el) => el.offsetWidth && el.scrollWidth > el.clientWidth + 2)
        .map((x) => x.className + " " + x.textContent.slice(0, 15))
        .slice(0, 5),
    ]);
    console.log(width, layout);
    if (width === 1280 || width === 320)
      await page.screenshot({ path: "studio-" + width + ".png" });
    assert.equal(layout[0], width);
  }
  await page.getByLabel("Add Deck").click();
  await page.getByLabel("Remove deck", { exact: true }).last().click();
  const link = page.getByLabel("YouTube URL A");
  await link.fill("bad");
  await link.press("Enter");
  await page.locator("p[role=alert]").waitFor();
  await link.blur();
  await page.keyboard.press("a");
  await page.waitForTimeout(600);
  assert.ok(await page.evaluate(() => window.peak > 0));
  console.log(
    "Audio",
    await page.evaluate(() => {
      const data = new Float32Array(window.meter.fftSize);
      window.meter.getFloatTimeDomainData(data);
      return [window.meter.context.state, window.peak];
    }),
  );
  for (const name of await page
    .locator("[data-pad]")
    .evaluateAll((els) => els.map((el) => el.dataset.pad)))
    await page
      .locator('[data-pad="' + name + '"]')
      .first()
      .dispatchEvent("click", { detail: 0 });
  await page.getByLabel("Stop all effects").click();
  await page.getByLabel("Pattern transport").click();
  await page.waitForTimeout(650);
  console.log("Sequencer", await page.locator(".sequence .on").textContent());
  await page.getByLabel("Pattern transport").click();
  await link.fill("https://youtu.be/M7lc1UVf-VE");
  await link.press("Enter");
  await page.waitForTimeout(7500);
  const status = page.locator(".status").first();
  console.log(
    "YouTube",
    await status.innerText(),
    await page.locator("[role=alert]").allTextContents(),
  );
  if ((await status.innerText()) === "Cued") {
    await page.getByLabel("Play A", { exact: true }).click();
    await page.waitForTimeout(4000);
    console.log("Live player", await status.innerText());
    if ((await status.innerText()) === "Playing") {
      await page.getByLabel("Pause A", { exact: true }).click();
      await page.waitForTimeout(900);
      console.log("Pause", await status.innerText());
      await page.getByLabel("Play A", { exact: true }).click();
      await page.waitForTimeout(1000);
      console.log("Resume", await status.innerText());
      const speed = page.getByLabel("Playback speed").first();
      const rates = await speed.locator("option").allTextContents();
      console.log("Rates", rates);
      const change = rates.find((v) => parseFloat(v) === 1.5);
      if (change) await speed.selectOption(change);
      await page.waitForTimeout(500);
      console.log(
        "Speed",
        await page.getByLabel("Playback speed").first().inputValue(),
      );
      if (change) assert.equal(await speed.inputValue(), change);
      const volumes = async () =>
        page.evaluate(() => {
          const p = window.YT.get(document.querySelector(".deck iframe").id);
          return [p.getVolume(), p.isMuted()];
        });
      console.log("Player volume and mute", await volumes());
      for (const [control, value] of [
        ["Master volume", 50],
        ["Volume A", 60],
        ["Crossfader", 100],
        ["Crossfader", 0],
        ["Crossfader", 50],
      ]) {
        await page
          .getByLabel(control, { exact: true })
          .evaluate((el, value) => {
            Object.getOwnPropertyDescriptor(
              HTMLInputElement.prototype,
              "value",
            ).set.call(el, value);
            el.dispatchEvent(new Event("input", { bubbles: true }));
          }, value);
        await page.waitForTimeout(300);
        console.log(control, value, await volumes());
      }
      const other = page.getByLabel("YouTube URL B");
      await other.fill("https://www.youtube.com/watch?v=M7lc1UVf-VE");
      await other.press("Enter");
      await page.waitForTimeout(5500);
      console.log(
        "Deck B",
        await page.locator("p[role=alert]").allTextContents(),
        await page.locator(".status").last().innerText(),
      );
      if ((await page.locator(".status").last().innerText()) === "Cued") {
        await page.getByLabel("Playback mode").selectOption("Auto Switch");
        await page.getByLabel("Pause A", { exact: true }).click();
        await page.waitForTimeout(4000);
        console.log("Switch", await page.locator(".status").allTextContents());
        assert.deepEqual(await page.locator(".status").allTextContents(), [
          "Paused",
          "Playing",
        ]);
        await page.getByLabel("Pause All", { exact: true }).click();
        await page.waitForTimeout(1000);
        console.log(
          "Pause All",
          await page.locator(".status").allTextContents(),
        );
      }
      await page.getByLabel("Stop All", { exact: true }).click();
    }
  }
  assert.deepEqual(errors, []);
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  await Promise.race([
    browser.close(),
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ]);
  server.closeAllConnections();
  server.close();
  process.exit(process.exitCode || 0);
}
