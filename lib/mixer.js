import { youtube, errors, visible, level, videoId } from "./youtube.js";
import { Engine } from "./audio.js";
export const modes = [
  "Manual",
  "Auto Switch",
  "Auto Crossfade",
  "Sequential",
  "Alternating Remix",
  "Random Remix",
];
const defaults = {
  master: 100,
  cross: 50,
  solo: null,
  mute: false,
  mode: modes[0],
  seconds: 3,
  interval: 8,
  trigger: "Now",
  beats: 0,
};
function deck(key) {
  return {
    key,
    side: key === "A" || key === "B" ? key : "Free",
    volume: 80,
    fade: 1,
    status: "Empty",
    cue: 0,
    bpm: "",
    rates: [],
    rate: 1,
    included: true,
  };
}
export class Studio {
  constructor() {
    Object.assign(this, defaults);
    this.decks = [deck("A"), deck("B")];
    this.selected = "A";
    this.audio = new Engine();
    this.draw = () => {};
    this.notice = "";
  }
  attach(draw) {
    this.draw = draw;
    this.audio.refresh = draw;
  }
  preferences(values) {
    Object.assign(this, values);
    this.save();
  }
  restore(keys, favs) {
    this.keys = keys;
    this.favs = favs;
    this.draw();
  }
  update(values = {}) {
    Object.assign(this, values);
    this.decks.forEach((d) => this.volume(d));
    this.draw();
  }
  edit(d, values) {
    Object.assign(d, values);
    this.update();
  }
  volume(d, force = false) {
    if (!d.ready) return;
    const v = level(d, this);
    if (!force && v !== d.sent && performance.now() - d.lastVolume < 40) {
      if (!d.throttle)
        d.throttle = setTimeout(() => {
          d.throttle = null;
          this.volume(d);
        }, 40);
      return;
    }
    if (force || v !== d.sent) {
      d.lastVolume = performance.now();
      d.sent = v;
      d.player.setVolume(v);
      if (v) d.player.unMute();
      else d.player.mute();
    }
  }
  add() {
    let i = 65;
    while (this.decks.some((d) => d.key === String.fromCharCode(i))) i++;
    this.decks.push(deck(String.fromCharCode(i)));
    this.draw();
  }
  clear(d, remove = false) {
    this.cancel();
    clearTimeout(d.throttle);
    d.throttle = null;
    clearTimeout(d.timeout);
    clearTimeout(d.watch);
    d.token = null;
    d.player?.destroy();
    if (this.solo === d.key) this.solo = null;
    if (remove) {
      this.decks = this.decks.filter((x) => x !== d);
      if (this.selected === d.key) this.selected = "A";
    } else
      Object.assign(d, deck(d.key), {
        ready: false,
        player: null,
        id: null,
        title: "",
        error: "",
        loop: false,
        mute: false,
        volume: d.volume,
        side: d.side,
        bpm: d.bpm,
      });
    this.draw();
  }
  async load(d, url, host) {
    const id = videoId(url);
    if (!id)
      return this.edit(d, {
        error: "Enter a valid YouTube link with an 11-character video ID.",
      });
    this.clear(d);
    const token = Symbol();
    this.edit(d, { id, token, status: "Loading" });
    const live = () => d.token === token;
    const fail = (error) => {
      if (live()) {
        clearTimeout(d.throttle);
        d.throttle = null;
        clearTimeout(d.timeout);
        clearTimeout(d.watch);
        this.cancel();
        d.token = null;
        d.player?.destroy();
        this.edit(d, { player: null, ready: false, status: "Error", error });
      }
    };
    try {
      const api = await youtube();
      if (!live()) return;
      const el = document.createElement("div");
      host.replaceChildren(el);
      d.timeout = setTimeout(
        () =>
          fail(
            "YouTube did not respond. Check embedding permissions or retry.",
          ),
        18000,
      );
      d.player = new api.Player(el, {
        width: "100%",
        height: "100%",
        playerVars: {
          origin: location.origin,
          playsinline: 1,
          controls: 1,
          autoplay: 0,
        },
        events: {
          onReady: ({ target }) => {
            if (live()) target.cueVideoById(id);
          },
          onError: (e) =>
            fail(
              errors[e.data] ||
                "Playback restricted. Try an unrestricted public video.",
            ),
          onAutoplayBlocked: () => {
            if (live()) this.block(d);
          },
          onPlaybackRateChange: (e) => {
            if (live()) this.edit(d, { rate: e.data });
          },
          onStateChange: (e) => {
            if (!live()) return;
            const p = e.target,
              n = e.data;
            if (n === -1) return;
            if ([5, 1, 2, 0].includes(n)) {
              clearTimeout(d.timeout);
              clearTimeout(d.watch);
              d.ready = true;
              d.title = p.getVideoData?.().title || id;
              d.rates = p.getAvailablePlaybackRates();
              d.rate = p.getPlaybackRate();
            }
            if (
              !d.backgroundPause &&
              [0, 2, 5].includes(n) &&
              d.status === "Playing" &&
              !this.decks.some((x) => x !== d && x.status === "Playing") &&
              (this.audio.following || this.audio.listening)
            )
              this.audio.endAuto();
            const before = d.status;
            d.status = ["Ended", "Playing", "Paused", "Buffering", "", "Cued"][
              n
            ];
            if (n === 1) {
              d.backgroundPause = false;
              this.notice = "";
              d.error = "";
              this.volume(d, true);
              this.arm(d);
            }
            this.update();
            if (n === 0 && !d.suppress) {
              if (d.loop) this.play(d, true, 0);
              else if (["Sequential", "Auto Crossfade"].includes(this.mode))
                this.next(d);
            }
            if (
              n === 2 &&
              before === "Playing" &&
              !d.suppress &&
              this.mode === "Auto Switch"
            )
              this.next(d);
            if (n === 2 || n === 1) d.suppress = false;
          },
        },
      });
    } catch (e) {
      fail(e.message);
    }
  }
  block(d) {
    clearTimeout(d.watch);
    this.cancel();
    this.edit(d, {
      status: "Blocked",
      error: "Tap Enable Audio or use the embedded player.",
    });
  }
  play(d, auto = false, at) {
    if (!d?.ready) return;
    if (
      auto &&
      (!visible(d.player) ||
        this.decks.some(
          (x) => x !== d && ["Playing", "Buffering"].includes(x.status),
        ))
    ) {
      this.update({
        notice:
          "Bring Deck " +
          d.key +
          " into view and press Play. Automatic starts require one visible player.",
      });
      return;
    }
    if (!auto) {
      this.audio.start();
      this.notice = "";
      this.resumeDecks = [];
      this.selected = d.key;
    }
    d.suppress = false;
    if (!d.fade) d.fade = 1;
    if (at != null) d.player.seekTo(at, true);
    this.volume(d, true);
    d.player.playVideo();
    clearTimeout(d.watch);
    d.watch = setTimeout(() => {
      if (d.ready && d.player.getPlayerState() !== 1) this.block(d);
    }, 10000);
    this.draw();
  }
  pause(d, stop = false) {
    if (!d?.ready) return;
    clearTimeout(d.watch);
    d.suppress = true;
    d.player.pauseVideo();
    if (stop) {
      d.player.cueVideoById(d.id);
      d.fade = 1;
    }
  }
  toggle(d) {
    if (!d?.ready) return;
    this.cancel();
    if (d.status === "Playing" || d.status === "Buffering") {
      this.pause(d);
      if (this.mode === "Auto Switch") this.next(d);
    } else if (this.trigger === "Now") this.play(d);
    else {
      this.audio.start();
      const beats = this.trigger === "Next bar" ? 4 : 1;
      const delay =
        this.audio.until(beats) +
        (this.trigger === "Count 4" ? 240 / this.audio.bpm : 0);
      if (this.trigger === "Count 4") this.audio.count();
      this.pending = setTimeout(() => this.play(d, true), delay * 1000);
      this.update({ notice: "Deck " + d.key + " queued • " + this.trigger });
    }
  }
  visibility(hidden) {
    this.audio.background = hidden;
    if (!hidden) {
      if (this.autoResume && this.resumeDecks?.length === 1) {
        const d = this.decks.find((x) => x.token === this.resumeDecks[0]);
        if (d?.ready && visible(d.player)) {
          this.resumeDecks = [];
          this.play(d, true);
        }
      }
      if (this.audio.ctx?.state === "suspended")
        this.audio.ctx.resume().catch(() => {});
      return;
    }
    this.cancel();
    if (this.audio.listening || this.audio.following)
      this.audio.endAuto("Auto Beat stopped with the hidden source.");
    if (
      this.audio.ctx &&
      (this.audio.running || this.audio.metro || this.audio.local?.enabled)
    )
      this.audio.schedule();
    const active = this.decks.filter(
      (d) => d.ready && ["Playing", "Buffering"].includes(d.status),
    );
    if (active.length) {
      this.resumeDecks = active.map((d) => d.token);
      for (const d of active) {
        d.backgroundPause = true;
        this.pause(d);
      }
      this.update({ notice: "YouTube paused while the tab was hidden." });
    }
  }
  resumePrevious() {
    const tokens = this.resumeDecks;
    this.resumeDecks = [];
    for (const d of this.decks)
      if (d.ready && tokens.includes(d.token)) this.play(d);
    this.update({ notice: "" });
  }
  all(action) {
    this.resumeDecks = [];
    if (action === "pause") this.audio.local?.pause();
    if (action !== "play" && (this.audio.following || this.audio.listening))
      this.audio.endAuto();
    this.cancel();
    this.notice = "";
    if (action === "play") {
      this.decks.forEach((d) => {
        if (d.ready) this.play(d);
      });
    } else {
      this.decks.forEach((d) => this.pause(d, action === "stop"));
      if (action === "stop") this.audio.stop();
      this.update();
    }
  }
  cancel() {
    clearTimeout(this.pending);
    clearInterval(this.ramp);
    clearTimeout(this.timer);
    this.busy = false;
  }
  get duration() {
    return (
      1000 * (this.beats ? (60 * this.beats) / this.audio.bpm : this.seconds)
    );
  }
  animate(fn, done, ms = this.duration) {
    this.cancel();
    this.busy = true;
    const start = performance.now();
    const tick = () => {
      const t = ms ? Math.min(1, (performance.now() - start) / ms) : 1;
      fn(t);
      this.update();
      if (t === 1) {
        clearInterval(this.ramp);
        this.busy = false;
        done?.();
      }
    };
    if (ms) this.ramp = setInterval(tick, 50);
    tick();
  }
  slide(to) {
    const start = this.cross;
    this.animate((t) => (this.cross = start + (to - start) * t));
  }
  fade(d, inward) {
    const start = inward ? 0 : d.fade;
    this.animate((t) => (d.fade = inward ? t : start * (1 - t)));
  }
  arm(d) {
    clearTimeout(this.timer);
    if (["Alternating Remix", "Random Remix"].includes(this.mode))
      this.timer = setTimeout(() => {
        if (d.status === "Playing") this.next(d);
      }, this.interval * 1000);
  }
  modeChange(mode) {
    this.cancel();
    this.update({ mode });
    const d = this.decks.find((x) => x.status === "Playing");
    if (d) this.arm(d);
  }
  next(d) {
    const i = this.decks.indexOf(d);
    const list = [...this.decks.slice(i + 1), ...this.decks.slice(0, i)].filter(
      (x) => x.ready && x.included && x.status !== "Blocked",
    );
    const incoming =
      this.mode === "Random Remix"
        ? list[Math.floor(Math.random() * list.length)]
        : list[0];
    if (!incoming || this.busy) return;
    if (!visible(incoming.player))
      return this.update({
        notice: "Scroll Deck " + incoming.key + " into view to switch.",
      });
    const ms = ["Auto Switch", "Sequential"].includes(this.mode)
      ? 0
      : this.duration / 2;
    const from = d.fade;
    this.animate(
      (t) => (d.fade = from * (1 - t)),
      () => {
        this.pause(d);
        const wait = performance.now();
        const start = () => {
          if (
            [1, 3].includes(d.player.getPlayerState()) ||
            d.status === "Playing"
          ) {
            if (performance.now() - wait < 2000) {
              this.pending = setTimeout(start, 60);
              return;
            }
            this.update({
              notice: "Switch cancelled. Pause the outgoing deck first.",
            });
            return;
          }
          d.fade = 1;
          incoming.fade = ms ? 0.001 : 1;
          if (incoming.side !== "Free") this.cross = 50;
          this.play(
            incoming,
            true,
            incoming.status === "Ended" ? 0 : undefined,
          );
          this.animate((t) => (incoming.fade = t), undefined, ms);
        };
        start();
      },
      ms,
    );
  }
  sync(d) {
    if (!d.ready || !d.bpm || !d.rates.length) return;
    const ratio = this.audio.bpm / d.bpm;
    const rate = d.rates.reduce((a, b) =>
      Math.abs(b - ratio) < Math.abs(a - ratio) ? b : a,
    );
    d.player.setPlaybackRate(rate);
    this.audio.start();
    const period = 60 / d.bpm;
    const index = Math.max(
      0,
      Math.round((d.player.getCurrentTime() - d.cue) / period),
    );
    this.cancel();
    this.pending = setTimeout(
      () => this.play(d, true, d.cue + index * period),
      this.audio.until(1) * 1000,
    );
    this.update({
      notice:
        "Next beat • " +
        rate +
        "× ≈ " +
        (d.bpm * rate).toFixed(1) +
        " BPM. YouTube timing is approximate.",
    });
  }
  tick() {
    if (this.mode !== "Auto Crossfade" || this.busy) return;
    const d = this.decks.find(
      (x) =>
        x.status === "Playing" &&
        !x.loop &&
        x.player.getDuration() > 0 &&
        (x.player.getDuration() - x.player.getCurrentTime()) / x.rate <=
          this.duration / 2000,
    );
    if (d) this.next(d);
  }
  reset() {
    this.cancel();
    this.decks.forEach((d) =>
      Object.assign(d, { volume: 80, fade: 1, mute: false }),
    );
    this.update(defaults);
  }
  dispose() {
    this.cancel();
    for (const d of this.decks) {
      d.token = null;
      clearTimeout(d.throttle);
      d.throttle = null;
      clearTimeout(d.timeout);
      clearTimeout(d.watch);
      d.player?.destroy();
    }
    this.audio.dispose();
  }
}
