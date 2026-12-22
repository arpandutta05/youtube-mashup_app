export const drums =
  "Deep Kick|Snare|Closed Hi-Hat|Open Hi-Hat|Clap|Crash Cymbal|Ride Cymbal|Low Tom|High Tom|808 Kick|Electronic Snare|Rim Shot|Cowbell|Shaker|Tambourine|Tabla|Dhol|Dholak|Conga|Sub Bass".split(
    "|",
  );
export const fx = [
  "Short",
  "Long",
  "Double",
  "Triple",
  "DJ Party",
  "Stadium",
  "Referee",
  "Carnival",
  "Rising",
  "Falling",
  "Train",
  "Bird",
  "Samba",
  "Crowd",
  "Electronic",
]
  .map((n) => n + " Whistle")
  .concat(
    "Air Horn|Double Air Horn|DJ Siren|Police Siren|Laser|Vinyl Scratch|Record Stop|Bass Drop|Sub Boom|EDM Riser|Reverse Cymbal|Explosion|Crowd Cheer|Applause|Thunder|Bell|Chime|Whoosh|Vocal-style DJ Hit|Festival Horn".split(
      "|",
    ),
  );
export const kits = {
  Acoustic: [1, 1, 1],
  EDM: [1.12, 0.85, 0.62],
  "Hip-Hop": [0.83, 1.22, 0.81],
  Trap: [1.22, 1.5, 0.48],
  Bollywood: [1.32, 0.88, 1.2],
  "Indian Percussion": [1.48, 1.1, 0.65],
  House: [0.98, 0.65, 0.73],
  Rock: [0.91, 1.44, 1.38],
};
// Each voice combines pitched partials, swept transients and filtered noise.
export function synth(engine, index, effect, time, gain) {
  const { ctx, noise, settings: s } = engine;
  const [tune, length, air] = effect
    ? [2 ** (s.Pitch / 12), s.Duration, 1]
    : kits[s.Kit];
  const bus = effect ? engine.fxBus : engine.drumBus;
  function voice(
    hz,
    end,
    seconds,
    amp,
    wave = "sine",
    offset = 0,
    attack = 0.003,
    vibrato = 0,
    depth = 0,
  ) {
    const t = time + offset * length,
      duration = seconds * length;
    const env = ctx.createGain(),
      source =
        wave === "noise" ? ctx.createBufferSource() : ctx.createOscillator();
    let node = source;
    if (wave === "noise") {
      source.buffer = noise;
      source.loop = true;
      node = ctx.createBiquadFilter();
      node.type = "bandpass";
      node.Q.value = 0.8;
      source.connect(node);
      amp *= air;
    } else source.type = wave;
    node.frequency.setValueAtTime(hz * tune, t);
    node.frequency.exponentialRampToValueAtTime(end * tune, t + duration);
    if (vibrato) {
      const lfo = ctx.createOscillator(),
        amount = ctx.createGain();
      lfo.frequency.value = vibrato;
      amount.gain.value = depth * tune;
      lfo.connect(amount).connect(node.frequency);
      lfo.start(t);
      lfo.stop(t + duration);
    }
    const top = amp * gain;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(
      top,
      t + Math.min(attack * length, duration * 0.9),
    );
    if (effect && attack < 0.1)
      env.gain.linearRampToValueAtTime(top * 0.8, t + duration * 0.72);
    env.gain.exponentialRampToValueAtTime(0.00001, t + duration);
    node.connect(env).connect(bus);
    const set = effect ? engine.effects : engine.hits;
    set.add(source);
    source.onended = () => {
      set.delete(source);
      node.disconnect();
      env.disconnect();
    };
    source.start(t);
    source.stop(t + duration + 0.005);
  }
  const hiss = (f, d, v, o = 0) => voice(f, f * 0.8, d, v, "noise", o);
  const thump = (f, d, v = 1) => {
    voice(f * 3, f, 0.085, 0.65 * v);
    voice(f * 1.18, f * 0.85, d, 1.45 * v, "sine", 0.015);
    hiss(2100, 0.045, 0.65 * v);
  };
  const metal = (f, d, v) => {
    for (const r of [1, 1.342, 1.76, 2.13, 2.55])
      voice(f * r, f * r, d, 0.11 * v, "square");
    hiss(7600, d * 1.2, 1.2 * v);
  };
  if (!effect) {
    switch (index) {
      case 0:
        return thump(53, 0.68);
      case 1:
        thump(185, 0.25, 0.55);
        return hiss(3300, 0.42, 2);
      case 2:
        return metal(3350, 0.115, 1);
      case 3:
        return metal(2890, 0.68, 0.85);
      case 4:
        for (let i = 0; i < 4; i++)
          hiss(1700, 0.12 + i * 0.046, 1.7, i * 0.014);
        return;
      case 5:
        return metal(1760, 2.9, 1.15);
      case 6:
        voice(2740, 2730, 1.3, 0.32);
        return metal(2450, 1.55, 0.65);
      case 7:
        return thump(100, 0.76);
      case 8:
        return thump(164, 0.52);
      case 9:
        return thump(43, 1.9);
      case 10:
        voice(390, 120, 0.34, 0.75, "triangle");
        return hiss(5900, 0.33, 1.8);
      case 11:
        voice(510, 470, 0.125, 1, "triangle");
        return voice(1710, 1660, 0.09, 0.5);
      case 12:
        voice(540, 540, 0.44, 0.39, "square");
        return voice(800, 800, 0.36, 0.33, "square");
      case 13:
        hiss(6100, 0.14, 1.3);
        return hiss(8700, 0.15, 0.78, 0.062);
      case 14:
        metal(3200, 0.31, 0.67);
        return hiss(6800, 0.26, 1, 0.04);
      case 15:
        voice(137, 226, 0.68, 0.86);
        voice(453, 446, 0.54, 0.43);
        return thump(330, 0.16, 0.43);
      case 16:
        thump(79, 1.05);
        hiss(1240, 0.38, 1.2);
        return voice(260, 162, 0.47, 0.54, "triangle");
      case 17:
        thump(144, 0.6);
        return voice(382, 263, 0.28, 0.6);
      case 18:
        voice(310, 182, 0.49, 1.2);
        return hiss(930, 0.135, 1.7);
      case 19:
        return voice(59, 44, 1.85, 1.48, "triangle", 0, 0.024);
    }
  }
  const whistle = (a, b, len, off = 0, v = 7, depth = 24) => {
    voice(a, b, len, 0.32, "sine", off, 0.018, v, depth);
    voice(a * 2, b * 2, len, 0.046, "sine", off);
    hiss(3900, len, 0.19, off);
  };
  const pattern = (notes, step, len) =>
    notes.forEach((n, i) => whistle(n, n * 1.04, len, i * step));
  const horn = (f, o, d) =>
    [1, 1.26, 1.51].forEach((r) =>
      voice(f * r, f * r * 0.93, d, 0.23, "sawtooth", o, 0.02, 5, 4),
    );
  switch (index) {
    case 0:
      return whistle(1630, 1720, 0.22);
    case 1:
      return whistle(1350, 1290, 1.7, 0, 5, 42);
    case 2:
      return pattern([1700, 1490], 0.25, 0.21);
    case 3:
      return pattern([1850, 1850, 1950], 0.18, 0.15);
    case 4:
      return pattern([1020, 1530, 1230, 1730], 0.19, 0.235);
    case 5:
      whistle(2080, 2010, 1.24);
      return whistle(2010, 2070, 1.14, 0.06, 12, 34);
    case 6:
      return whistle(2440, 2410, 0.88, 0, 42, 93);
    case 7:
      return pattern([980, 1470, 980, 1960, 1470], 0.14, 0.13);
    case 8:
      return whistle(650, 2300, 1.06);
    case 9:
      return whistle(2490, 710, 0.94);
    case 10:
      for (const f of [360, 454, 540]) whistle(f, f * 0.84, 1.9, 0, 3, 6);
      return;
    case 11:
      whistle(1890, 3450, 0.18);
      return whistle(3100, 1960, 0.29, 0.21, 23, 115);
    case 12:
      return pattern([1100, 1650, 1650, 1100, 1100, 1650], 0.11, 0.096);
    case 13:
      for (let i = 0; i < 8; i++)
        whistle(1200 + i * 127, 1820 - i * 85, 0.66, i * 0.103, 9 + i, 58);
      return;
    case 14:
      return voice(720, 1580, 0.85, 0.38, "triangle", 0, 0.01, 18, 220);
    case 15:
      return horn(285, 0, 1.16);
    case 16:
      horn(340, 0, 0.33);
      return horn(340, 0.41, 0.72);
    case 17:
      return voice(710, 910, 2, 0.29, "sawtooth", 0, 0.02, 2, 380);
    case 18:
      for (let i = 0; i < 6; i++)
        voice(
          i % 2 ? 710 : 960,
          i % 2 ? 710 : 960,
          0.29,
          0.34,
          "triangle",
          i * 0.29,
        );
      return;
    case 19:
      return voice(2890, 50, 0.49, 0.4, "square");
    case 20:
      for (let i = 0; i < 5; i++)
        voice(
          i % 2 ? 4700 : 440,
          i % 2 ? 410 : 4600,
          0.15,
          1.2,
          "noise",
          i * 0.123,
        );
      return;
    case 21:
      voice(490, 18, 0.74, 0.4, "sawtooth");
      return voice(3300, 100, 0.8, 0.65, "noise");
    case 22:
      return voice(230, 28, 1.85, 0.91, "triangle");
    case 23:
      thump(39, 1.2);
      return hiss(130, 0.88, 0.91);
    case 24:
      return voice(120, 1820, 2.1, 0.35, "sawtooth", 0, 1.86, 9, 32);
    case 25:
      return voice(2200, 9400, 1.36, 1.2, "noise", 0, 1.22);
    case 26:
      thump(63, 0.9);
      return voice(1600, 60, 1.6, 2, "noise");
    case 27:
      voice(560, 1240, 2.2, 1.2, "noise", 0, 0.36);
      return whistle(1250, 1700, 0.82, 0.37);
    case 28:
      for (let i = 0; i < 45; i++)
        hiss(900 + Math.random() * 3100, 0.083, 1.16, Math.random() * 1.42);
      return;
    case 29:
      for (let i = 0; i < 6; i++) hiss(95 + i * 28, 1.6, 1.9, i * 0.18);
      return;
    case 30:
      for (const r of [1, 2.02, 2.71, 4.15])
        voice(530 * r, 530 * r, 1.6 / r, 0.44 / r);
      return;
    case 31:
      for (const [i, f] of [784, 988, 1175, 1568].entries())
        voice(f, f, 0.67, 0.29, "sine", i * 0.14);
      return;
    case 32:
      return voice(140, 5600, 1.06, 1.65, "noise", 0, 0.56);
    case 33:
      voice(160, 104, 0.38, 0.38, "sawtooth");
      voice(735, 410, 0.41, 0.26);
      return voice(1280, 830, 0.29, 0.18);
    case 34:
      horn(220, 0, 0.29);
      horn(277, 0.32, 0.28);
      return horn(330, 0.64, 0.8);
  }
}
