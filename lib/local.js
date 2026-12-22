import { attacks, accompaniment } from "./rhythm.js";
export class LocalSong {
  constructor(engine, element, render) {
    this.a = engine;
    this.el = element;
    this.render = render;
    this.notes = [];
    this.pending = new Set();
  }
  enable(value) {
    this.enabled = value;
  }
  reset() {
    for (const source of this.pending) source.stop();
    this.pending.clear();
    this.index = this.notes.findIndex(
      (n) => n.time >= this.el.currentTime - 0.01,
    );
    if (this.index < 0) this.index = this.notes.length;
  }
  async load(file) {
    this.a.start();
    this.a.stop();
    this.dispose();
    this.notes = [];
    this.enabled = false;
    const url = (this.url = URL.createObjectURL(file));
    this.el.src = url;
    this.render("Checking rhythm locally...");
    try {
      const buffer = await this.a.ctx.decodeAudioData(await file.arrayBuffer());
      if (this.url !== url) return;
      this.notes = accompaniment(
        attacks(
          buffer.getChannelData(0),
          buffer.sampleRate,
          buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : null,
        ),
      );
      this.reset();
      this.render(
        this.notes.length
          ? "Found a steady passage near " +
              this.notes[0].bpm +
              " BPM. " +
              this.notes.filter((n) => n.bass).length +
              " bass hits matched. Enable Match drums to file and press Play."
          : "No reliable pulse. Song playback only.",
      );
    } catch {
      if (this.url === url)
        this.render("Could not analyze this file. Try MP3 or WAV.");
    }
  }
  schedule(now) {
    if (
      !this.enabled ||
      this.el.paused ||
      this.el.seeking ||
      this.el.readyState < 3
    )
      return;
    const position = this.el.currentTime,
      rate = this.el.playbackRate;
    const horizon = this.a.background ? 1.25 : 0.1;
    while (this.index < this.notes.length) {
      const n = this.notes[this.index],
        delay = (n.time - position) / rate;
      if (delay > horizon) break;
      this.index++;
      if (delay < -0.03) continue;
      const existing = new Set(this.a.hits);
      this.a.hit(n.voice, false, now + Math.max(0, delay), n.gain);
      for (const source of this.a.hits)
        if (!existing.has(source)) {
          this.pending.add(source);
          source.addEventListener("ended", () => this.pending.delete(source), {
            once: true,
          });
        }
    }
  }
  pause() {
    this.el.pause();
    this.reset();
  }
  stop() {
    this.pause();
    if (this.url) this.el.currentTime = 0;
  }
  dispose() {
    this.pause();
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = null;
  }
}
