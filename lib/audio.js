import { listen } from "./beat.js";
import { synth } from "./sounds.js";
export const patterns = {
  EDM: "048c 4c 26ae e 4c 037b 79 f",
  "Hip-Hop": "038a 4c 02468ace 7 c 08 36 -",
  Trap: "06bf 8 012346789abdef a 8 06bd 7 e",
  House: "048c 4c 02468ace 26ae c 26ae 3b -",
  Techno: "048c c 13579bdf 2a 6 0369c 57bf -",
  Bollywood: "0378be 49c 0268ae 7f 4c 08 1369bd e",
  Bhangra: "0368be 47cf 02468ace a 4c 06a 03589bd 7",
  "Indian Wedding DJ": "048c 36bc 0268ae f 4c 08 023568abde 7f",
  Festival: "048c 4c 2367abef 26ae 4c 048a 7f 2a",
  "Lo-Fi": "059 4d 02568abe e d 09 7 -",
  Disco: "048c 4c 0123456789abcdef 26ae 4c 02689ae 37bf -",
};
export const tracks = [
  "Kick",
  "Snare",
  "Closed hat",
  "Open hat",
  "Clap",
  "Bass",
  "Percussion",
  "Whistle",
];
export const processing = {
  Delay: 220,
  Echo: 20,
  Reverb: 12,
  Bass: 0,
  Treble: 0,
  "Low pass": 20000,
  "High pass": 20,
  Drive: 0,
  Compression: 12,
  Pan: 0,
  Wet: 24,
};
export const drumDefaults = {
  Kit: "Acoustic",
  Drums: 92,
  Boost: 3,
  Punch: 3,
  muted: false,
};
export class Engine {
  constructor() {
    this.settings = {
      ...processing,
      ...drumDefaults,
      FX: 72,
      Pitch: 0,
      Duration: 1,
    };
    this.pads = Array(20).fill(100);
    this.vol = Array(8).fill(78);
    this.mutes = [];
    this.effects = new Set();
    this.hits = new Set();
    this.size = 16;
    this.bpm = 120;
    this.swing = 0;
    this.step = 0;
    this.current = -1;
    this.beat = -1;
    this.events = [];
    this.pattern("EDM");
  }
  endAuto(message = "") {
    this.session = null;
    this.cleanup?.();
    this.cleanup = null;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    if (this.following) {
      this.running = false;
      this.silence(this.hits);
      this.events = [];
      this.current = -1;
    }
    this.following = false;
    this.rhythm = null;
    this.listening = false;
    this.message = message;
    this.refresh?.();
  }
  async detect() {
    this.start();
    this.stop();
    const session = (this.session = Symbol());
    this.change({
      listening: true,
      message: "Allow microphone access to detect the beat.",
    });
    try {
      if (!navigator.mediaDevices?.getUserMedia)
        return this.endAuto(
          "Microphone unavailable. Use HTTPS or localhost and allow access.",
        );
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      if (this.session !== session) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.stream = stream;
      stream.getAudioTracks()[0].onended = () => {
        if (this.session === session) this.endAuto("Microphone disconnected.");
      };
      await this.ctx.resume();
      if (this.session !== session) return;
      this.cleanup = listen(
        this.ctx,
        stream,
        (result) => {
          if (!result)
            return this.endAuto(
              "No steady beat found. Try a louder passage or use Tap tempo.",
            );
          this.endAuto();
          const { phase, period, bpm } = result;
          this.rhythm = result.rhythm;
          this.autoPeriod = period;
          const next = Math.ceil(
            (this.ctx.currentTime + 0.14 - phase) / period,
          );
          this.time = phase + next * period - (this.ctx.outputLatency || 0);
          this.autoOffset = next * 2;
          this.events = [];
          this.step = this.pulse = 0;
          this.change({
            running: true,
            following: true,
            bpm,
            message:
              "Detected " +
              bpm +
              " BPM. Following repeated accents with mic off.",
          });
        },
        (n) =>
          this.change({
            message: "Listening for a steady beat... " + n + " accents",
          }),
      );
    } catch (err) {
      if (this.session === session)
        this.endAuto(
          err.name === "NotAllowedError"
            ? "Microphone permission denied. Allow access or use Tap tempo."
            : "Unable to start microphone. Check your input device.",
        );
    }
  }
  subscribe(name, fn) {
    this[name] = fn;
    return () => {
      this[name] = null;
    };
  }
  change(values) {
    Object.assign(this, values);
    this.refresh();
  }
  assign(field, i, value) {
    this[field][i] = value;
    this.refresh();
  }
  toggle(j, i) {
    this.grid[j][i] = !this.grid[j][i];
    this.refresh();
  }
  holdFX(fn) {
    clearInterval(this.hold);
    this.hold = setInterval(fn, 500);
  }
  pattern(name) {
    this.name = name;
    this.grid = patterns[name]
      .split(" ")
      .map((row) =>
        Array.from({ length: 32 }, (_, i) =>
          row.includes((i % 16).toString(16)),
        ),
      );
  }
  start() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext({ latencyHint: "interactive" }));
      const gain = () => c.createGain();
      const filter = (type, f) => {
        const n = c.createBiquadFilter();
        n.type = type;
        n.frequency.value = f;
        return n;
      };
      this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.drumBus = gain();
      this.fxBus = gain();
      this.punch = filter("lowshelf", 110);
      this.bass = filter("lowshelf", 180);
      this.high = filter("highshelf", 5200);
      this.lowpass = filter("lowpass", 20000);
      this.highpass = filter("highpass", 20);
      this.shape = c.createWaveShaper();
      this.comp = c.createDynamicsCompressor();
      this.pan = c.createStereoPanner();
      this.drumBus.connect(this.punch).connect(this.bass);
      this.fxBus.connect(this.bass);
      this.bass
        .connect(this.high)
        .connect(this.lowpass)
        .connect(this.highpass)
        .connect(this.shape)
        .connect(this.comp)
        .connect(this.pan);
      this.delay = c.createDelay(2);
      this.feedback = gain();
      this.wet = gain();
      this.dry = gain();
      this.pan.connect(this.delay).connect(this.feedback).connect(this.delay);
      this.delay.connect(this.wet);
      const reverb = c.createConvolver(),
        impulse = c.createBuffer(2, c.sampleRate * 1.6, c.sampleRate);
      for (let j = 0; j < 2; j++) {
        const a = impulse.getChannelData(j);
        for (let i = 0; i < a.length; i++)
          a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 3;
      }
      reverb.buffer = impulse;
      this.room = gain();
      this.pan.connect(reverb).connect(this.room).connect(this.wet);
      const limiter = c.createDynamicsCompressor();
      limiter.threshold.value = -4;
      limiter.knee.value = 0;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.001;
      limiter.release.value = 0.085;
      const cap = c.createWaveShaper();
      cap.curve = Float32Array.from(
        { length: 2049 },
        (_, i) => 0.96 * Math.tanh(i / 1024 - 1),
      );
      this.pan.connect(this.dry).connect(limiter);
      this.wet.connect(limiter);
      limiter.connect(cap).connect(c.destination);
      this.apply();
      this.time = c.currentTime + 0.04;
      this.pulse = 0;
      this.timer = setInterval(() => this.schedule(), 22);
    }
    if (this.ctx.state !== "running") this.ctx.resume().catch(() => {});
  }
  apply() {
    if (!this.ctx) return;
    const s = this.settings;
    const set = (param, value) =>
      param.setTargetAtTime(value, this.ctx.currentTime, 0.012);
    set(
      this.drumBus.gain,
      s.muted ? 0 : (s.Drums / 100) * 10 ** (s.Boost / 20),
    );
    set(this.fxBus.gain, s.FX / 100);
    set(this.punch.gain, s.Punch);
    set(this.bass.gain, s.Bass);
    set(this.high.gain, s.Treble);
    set(this.highpass.frequency, s["High pass"]);
    set(this.lowpass.frequency, s["Low pass"]);
    set(this.comp.threshold, -s.Compression);
    this.comp.ratio.value = 4;
    this.comp.attack.value = 0.009;
    set(this.pan.pan, s.Pan / 100);
    set(this.delay.delayTime, s.Delay / 1000);
    set(this.feedback.gain, s.Echo / 100);
    set(this.room.gain, s.Reverb / 50);
    set(this.wet.gain, s.Wet / 100);
    set(this.dry.gain, 1 - s.Wet / 100);
    if (this.drive !== s.Drive) {
      this.drive = s.Drive;
      this.shape.curve = s.Drive
        ? Float32Array.from({ length: 2049 }, (_, i) =>
            Math.tanh((i / 1024 - 1) * (1 + s.Drive / 10)),
          )
        : null;
    }
  }
  hit(i, effect = false, time, g = 1) {
    this.start();
    if (!effect) g *= this.pads[i] / 100;
    if (g > 0) synth(this, i, effect, time ?? this.ctx.currentTime, g);
  }
  until(n) {
    return (
      Math.max(0, this.time - this.ctx.currentTime) +
      (((n * 4 - (this.pulse % (n * 4))) % (n * 4)) * 15) / this.bpm
    );
  }
  count() {
    const t = this.ctx.currentTime + this.until(1);
    for (let i = 0; i < 4; i++)
      this.hit(11, false, t + (i * 60) / this.bpm, 0.58);
  }
  schedule() {
    const now = this.ctx.currentTime;
    this.local?.schedule(now);
    if (this.time < now - 0.1) this.time = now + 0.015;
    // Hidden tabs may receive timer callbacks only once per second.
    const horizon =
      this.background && (this.running || this.metro) ? 1.3 : 0.105;
    while (this.time < now + horizon) {
      const beat = this.pulse % 4 === 0;
      const t =
        this.time + (this.pulse % 2 ? ((this.swing / 100) * 15) / this.bpm : 0);
      if (beat && this.metro)
        this.hit(11, false, t, this.pulse % 16 ? 0.34 : 0.68);
      if (this.running || beat)
        this.events.push({
          t,
          beat: beat ? (this.pulse / 4) % 4 : null,
          step: this.running ? this.step : null,
        });
      if (this.running && this.rhythm) {
        const voice =
          this.rhythm[(this.autoOffset + Math.floor(this.pulse / 2)) % 8];
        if (this.pulse % 2 === 0 && voice != null)
          this.hit(voice, false, t, 0.29);
        this.step = (this.step + 1) % this.size;
      } else if (this.running) {
        this.grid.forEach((row, i) => {
          if (row[this.step] && !this.mutes[i])
            this.hit(
              [0, 1, 2, 3, 4, 19, 15, 0][i],
              i === 7,
              t,
              this.vol[i] / 100,
            );
        });
        this.step = (this.step + 1) % this.size;
      }
      this.time += this.rhythm ? this.autoPeriod / 4 : 15 / this.bpm;
      this.pulse++;
    }
    while (this.events[0]?.t <= now) {
      const e = this.events.shift();
      if (e.beat != null) this.beat = e.beat;
      if (e.step != null) this.current = e.step;
      this.onStep?.();
      if (e.beat != null) this.onBeat?.();
    }
  }
  silence(set) {
    for (const source of set) source.stop();
    set.clear();
  }
  stopFX() {
    this.silence(this.effects);
    clearInterval(this.hold);
  }
  stop() {
    if (this.listening || this.following) this.endAuto();
    this.local?.stop();
    this.stopFX();
    this.silence(this.hits);
    this.metro = this.running = false;
    this.step = 0;
    this.current = -1;
    this.events = [];
  }
  dispose() {
    this.stop();
    clearInterval(this.timer);
    this.ctx?.close();
    this.ctx = null;
  }
}
