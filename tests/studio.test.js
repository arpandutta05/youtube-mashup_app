import test from "node:test";
import assert from "node:assert/strict";
import { videoId, level } from "../lib/youtube.js";
import { Studio } from "../lib/mixer.js";
test("accepted and rejected links", () => {
  const id = "M7lc1UVf-VE";
  for (const prefix of [
    "youtube.com/watch?t=2&v=",
    "https://youtu.be/",
    "m.youtube.com/watch?v=",
    "www.youtube.com/shorts/",
    "youtube.com/live/",
    "youtube.com/embed/",
  ])
    assert.equal(
      videoId(
        prefix + id + "&list=x".replace("&", prefix.includes("?") ? "&" : "?"),
      ),
      id,
    );
  for (const url of [
    "fakeyoutube.com/watch?v=" + id,
    "https://youtube.com/watch?v=short",
    "javascript:alert(1)",
    "youtu.be/" + id + "x",
  ])
    assert.equal(videoId(url), null);
});
test("equal power and stored preferences", () => {
  const s = new Studio(),
    [a, b] = s.decks;
  assert.equal(level(a, s), 57);
  s.cross = 0;
  assert.equal(level(a, s), 80);
  assert.equal(level(b, s), 0);
  s.cross = 100;
  s.master = 50;
  assert.equal(level(b, s), 40);
  assert.equal(a.volume, 80);
  s.solo = "A";
  assert.equal(level(b, s), 0);
});
test("adding and removing preserves references", () => {
  const s = new Studio(),
    a = s.decks[0];
  s.add();
  s.clear(s.decks[2], true);
  assert.equal(s.decks[0], a);
  assert.equal(s.decks.length, 2);
});

test("look-ahead clock stays aligned over 32 bars with irregular polling", () => {
  const { audio } = new Studio();
  audio.ctx = { currentTime: 0 };
  audio.running = true;
  audio.grid.forEach((row) => row.fill(false));
  audio.grid[0].fill(true);
  audio.pulse = 0;
  audio.time = 0.04;
  const times = [];
  audio.hit = (i, e, t) => times.push(t);
  for (let tick = 0; audio.ctx.currentTime < 64; tick++) {
    audio.schedule();
    audio.ctx.currentTime += tick % 2 ? 0.016 : 0.037;
  }
  assert.ok(times.length >= 512);
  times.forEach((t, i) =>
    assert.ok(Math.abs(t - (0.04 + i * 0.125)) < 0.00001),
  );
});
test("Pause All suppresses automatic switches and Stop All cancels timers", async () => {
  const s = new Studio();
  s.mode = "Auto Switch";
  let calls = 0;
  for (const d of s.decks) {
    d.ready = true;
    d.player = {
      pauseVideo() {
        calls++;
      },
      cueVideoById() {},
      setVolume() {},
      unMute() {},
    };
  }
  s.pending = setTimeout(() => calls++, 1);
  s.all("pause");
  assert.ok(s.decks.every((d) => d.suppress));
  s.all("stop");
  await new Promise((resolve) => setTimeout(resolve, 15));
  assert.equal(calls, 4);
});
test("hidden tab preserves manual pattern and resumes only previously active decks", () => {
  const s = new Studio(),
    a = s.audio;
  a.ctx = { currentTime: 0 };
  a.time = 0.04;
  a.pulse = 0;
  a.running = true;
  a.following = false;
  const times = [];
  a.hit = (i, fx, t) => times.push(t);
  const [first, second] = s.decks;
  const calls = [];
  for (const d of s.decks)
    Object.assign(d, {
      ready: true,
      token: Symbol(),
      status: d === first ? "Playing" : "Paused",
      player: {
        pauseVideo() {
          calls.push(d.key);
        },
        setVolume() {},
        unMute() {},
      },
    });
  s.visibility(true);
  assert.deepEqual(calls, ["A"]);
  assert.ok(!a.following && a.running);
  assert.ok(times.some((t) => t >= 1));
  s.visibility(false);
  s.play = (d) => calls.push(d.key);
  s.resumePrevious();
  assert.deepEqual(calls, ["A", "A"]);
  assert.equal(second.status, "Paused");
  a.ctx = null;
  s.cancel();
});
