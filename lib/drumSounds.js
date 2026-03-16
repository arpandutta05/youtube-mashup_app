// Web Audio API-based drum sound generation

let audioContext = null;

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioContext;
}

function createEnvelope(gainNode, attack = 0.005, decay = 0.1, sustain = 0.3, release = 0.1) {
  const now = audioContext.currentTime;
  gainNode.setValueAtTime(0, now);
  gainNode.linearRampToValueAtTime(1, now + attack);
  gainNode.linearRampToValueAtTime(sustain, now + attack + decay);
  gainNode.linearRampToValueAtTime(0, now + attack + decay + release);
  return attack + decay + release;
}

export function playDrumSound(soundName) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const gainNode = ctx.createGain();
  gainNode.connect(ctx.destination);

  switch (soundName) {
    case 'kick':
      return playKick(ctx, gainNode, now);
    case 'snare':
      return playSnare(ctx, gainNode, now);
    case 'hihat-closed':
      return playHihatClosed(ctx, gainNode, now);
    case 'hihat-open':
      return playHihatOpen(ctx, gainNode, now);
    case 'tom-high':
      return playTom(ctx, gainNode, now, 150);
    case 'tom-mid':
      return playTom(ctx, gainNode, now, 110);
    case 'tom-low':
      return playTom(ctx, gainNode, now, 80);
    case 'clap':
      return playClap(ctx, gainNode, now);
    case 'crash':
      return playCrash(ctx, gainNode, now);
    case 'cowbell':
      return playCowbell(ctx, gainNode, now);
    case 'ride':
      return playRide(ctx, gainNode, now);
    case 'perc':
      return playPerc(ctx, gainNode, now);
    default:
      return 0;
  }
}

function playKick(ctx, gainNode, now) {
  gainNode.gain.setValueAtTime(0.8, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  const osc = ctx.createOscillator();
  osc.connect(gainNode);
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(40, now + 0.5);
  osc.start(now);
  osc.stop(now + 0.5);

  return 0.5;
}

function playSnare(ctx, gainNode, now) {
  gainNode.gain.setValueAtTime(0.4, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  // White noise for snare
  const bufferSize = ctx.sampleRate * 0.2;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    noiseData[i] = Math.random() * 2 - 1;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.connect(gainNode);
  noiseSource.start(now);
  noiseSource.stop(now + 0.2);

  return 0.2;
}

function playHihatClosed(ctx, gainNode, now) {
  gainNode.gain.setValueAtTime(0.3, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  const bufferSize = ctx.sampleRate * 0.1;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    noiseData[i] = Math.random() * 2 - 1;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.connect(gainNode);
  noiseSource.start(now);
  noiseSource.stop(now + 0.1);

  return 0.1;
}

function playHihatOpen(ctx, gainNode, now) {
  gainNode.gain.setValueAtTime(0.4, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

  const bufferSize = ctx.sampleRate * 0.3;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    noiseData[i] = Math.random() * 2 - 1;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.connect(gainNode);
  noiseSource.start(now);
  noiseSource.stop(now + 0.3);

  return 0.3;
}

function playTom(ctx, gainNode, now, frequency) {
  gainNode.gain.setValueAtTime(0.5, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  const osc = ctx.createOscillator();
  osc.connect(gainNode);
  osc.frequency.setValueAtTime(frequency, now);
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.6, now + 0.15);
  osc.start(now);
  osc.stop(now + 0.15);

  return 0.15;
}

function playClap(ctx, gainNode, now) {
  gainNode.gain.setValueAtTime(0.5, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  const bufferSize = ctx.sampleRate * 0.15;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    noiseData[i] = Math.random() * 2 - 1;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.connect(gainNode);
  noiseSource.start(now);
  noiseSource.stop(now + 0.15);

  return 0.15;
}

function playCrash(ctx, gainNode, now) {
  gainNode.gain.setValueAtTime(0.6, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

  const bufferSize = ctx.sampleRate * 0.8;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    noiseData[i] = Math.random() * 2 - 1;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.connect(gainNode);
  noiseSource.start(now);
  noiseSource.stop(now + 0.8);

  return 0.8;
}

function playCowbell(ctx, gainNode, now) {
  gainNode.gain.setValueAtTime(0.4, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

  const osc = ctx.createOscillator();
  osc.connect(gainNode);
  osc.frequency.setValueAtTime(540, now);
  osc.frequency.exponentialRampToValueAtTime(400, now + 0.3);
  osc.start(now);
  osc.stop(now + 0.3);

  return 0.3;
}

function playRide(ctx, gainNode, now) {
  gainNode.gain.setValueAtTime(0.35, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  const bufferSize = ctx.sampleRate * 0.4;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    noiseData[i] = Math.random() * 2 - 1;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.connect(gainNode);
  noiseSource.start(now);
  noiseSource.stop(now + 0.4);

  return 0.4;
}

function playPerc(ctx, gainNode, now) {
  gainNode.gain.setValueAtTime(0.45, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  const osc = ctx.createOscillator();
  osc.connect(gainNode);
  osc.frequency.setValueAtTime(200, now);
  osc.frequency.exponentialRampToValueAtTime(100, now + 0.2);
  osc.start(now);
  osc.stop(now + 0.2);

  return 0.2;
}

export function resumeAudioContext() {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
}
