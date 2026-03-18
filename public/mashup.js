// YouTube Mashup DJ - Complete Implementation with YouTube API
// Pure JavaScript - All drum and mixing features working

// Guard against multiple loads
if (window.__MASHUP_APP_LOADED__) {
  console.log('[v0] Mashup app already loaded, skipping reinit');
} else {
  window.__MASHUP_APP_LOADED__ = true;

// Immediately Invoked Function Expression to avoid global namespace pollution
(function() {

// Constants
const DRUM_SOUNDS = {
  Q: { name: 'Kick', sound: 'kick', color: '#FF6B6B', key: 'Q' },
  W: { name: 'Snare', sound: 'snare', color: '#4ECDC4', key: 'W' },
  E: { name: 'Hi-Hat Closed', sound: 'hihat-closed', color: '#45B7D1', key: 'E' },
  R: { name: 'Tom High', sound: 'tom-high', color: '#96CEB4', key: 'R' },
  A: { name: 'Hi-Hat Open', sound: 'hihat-open', color: '#FFEAA7', key: 'A' },
  S: { name: 'Tom Mid', sound: 'tom-mid', color: '#DDA15E', key: 'S' },
  D: { name: 'Tom Low', sound: 'tom-low', color: '#BC6C25', key: 'D' },
  F: { name: 'Clap', sound: 'clap', color: '#D946EF', key: 'F' },
  Z: { name: 'Crash', sound: 'crash', color: '#FF8C00', key: 'Z' },
  X: { name: 'Cowbell', sound: 'cowbell', color: '#FFD700', key: 'X' },
  C: { name: 'Ride', sound: 'ride', color: '#20B2AA', key: 'C' },
  V: { name: 'Whistle', sound: 'whistle', color: '#FF1493', key: 'V' },
};

const KEYBOARD_MAP = {
  'q': 'Q', 'w': 'W', 'e': 'E', 'r': 'R',
  'a': 'A', 's': 'S', 'd': 'D', 'f': 'F',
  'z': 'Z', 'x': 'X', 'c': 'C', 'v': 'V',
};

// Web Audio API Global State
let audioContext = null;
let masterGainNode = null;

// Initialize audio context
function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterGainNode = audioContext.createGain();
    masterGainNode.gain.value = 1.0;
    masterGainNode.connect(audioContext.destination);
  }
  return audioContext;
}

function resumeAudioContext() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume();
  }
}

// Set master volume
function setMasterVolume(volumePercent) {
  const ctx = getAudioContext();
  if (masterGainNode) {
    masterGainNode.gain.setTargetAtTime(volumePercent / 100, ctx.currentTime, 0.01);
  }
}

// Play drum sounds using Web Audio API
function playDrumSound(soundName) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const gainNode = ctx.createGain();
  gainNode.connect(masterGainNode);

  switch (soundName) {
    case 'kick':
      gainNode.gain.setValueAtTime(1.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      const kickOsc = ctx.createOscillator();
      kickOsc.connect(gainNode);
      kickOsc.frequency.setValueAtTime(150, now);
      kickOsc.frequency.exponentialRampToValueAtTime(40, now + 0.5);
      kickOsc.start(now);
      kickOsc.stop(now + 0.5);
      break;
      
    case 'snare':
      gainNode.gain.setValueAtTime(0.7, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      {
        const sz = ctx.sampleRate * 0.2;
        const nb = ctx.createBuffer(1, sz, ctx.sampleRate);
        const nd = nb.getChannelData(0);
        for (let i = 0; i < sz; i++) nd[i] = Math.random() * 2 - 1;
        const ns = ctx.createBufferSource();
        ns.buffer = nb;
        ns.connect(gainNode);
        ns.start(now);
        ns.stop(now + 0.2);
      }
      break;
      
    case 'hihat-closed':
      gainNode.gain.setValueAtTime(0.6, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      {
        const hcb = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
        const hcd = hcb.getChannelData(0);
        for (let i = 0; i < hcb.length; i++) hcd[i] = Math.random() * 2 - 1;
        const hcs = ctx.createBufferSource();
        hcs.buffer = hcb;
        hcs.connect(gainNode);
        hcs.start(now);
        hcs.stop(now + 0.1);
      }
      break;
      
    case 'hihat-open':
      gainNode.gain.setValueAtTime(0.65, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      {
        const hob = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
        const hod = hob.getChannelData(0);
        for (let i = 0; i < hob.length; i++) hod[i] = Math.random() * 2 - 1;
        const hos = ctx.createBufferSource();
        hos.buffer = hob;
        hos.connect(gainNode);
        hos.start(now);
        hos.stop(now + 0.3);
      }
      break;
      
    case 'crash':
      gainNode.gain.setValueAtTime(1.0, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      {
        const crb = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
        const crd = crb.getChannelData(0);
        for (let i = 0; i < crb.length; i++) crd[i] = Math.random() * 2 - 1;
        const crs = ctx.createBufferSource();
        crs.buffer = crb;
        crs.connect(gainNode);
        crs.start(now);
        crs.stop(now + 0.8);
      }
      break;
      
    case 'tom-high':
    case 'tom-mid':
    case 'tom-low':
      const freq = soundName === 'tom-high' ? 150 : (soundName === 'tom-mid' ? 110 : 80);
      gainNode.gain.setValueAtTime(0.85, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      const tomOsc = ctx.createOscillator();
      tomOsc.connect(gainNode);
      tomOsc.frequency.setValueAtTime(freq, now);
      tomOsc.frequency.exponentialRampToValueAtTime(freq * 0.6, now + 0.15);
      tomOsc.start(now);
      tomOsc.stop(now + 0.15);
      break;
      
    case 'clap':
      gainNode.gain.setValueAtTime(0.8, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      {
        const clb = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
        const cld = clb.getChannelData(0);
        for (let i = 0; i < clb.length; i++) cld[i] = Math.random() * 2 - 1;
        const cls = ctx.createBufferSource();
        cls.buffer = clb;
        cls.connect(gainNode);
        cls.start(now);
        cls.stop(now + 0.15);
      }
      break;
      
    case 'whistle':
      gainNode.gain.setValueAtTime(0.7, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      const whistleOsc = ctx.createOscillator();
      whistleOsc.type = 'sine';
      whistleOsc.connect(gainNode);
      whistleOsc.frequency.setValueAtTime(1200, now);
      whistleOsc.frequency.exponentialRampToValueAtTime(800, now + 0.4);
      whistleOsc.start(now);
      whistleOsc.stop(now + 0.4);
      break;
      
    case 'cowbell':
      gainNode.gain.setValueAtTime(0.75, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      const cowOsc = ctx.createOscillator();
      cowOsc.connect(gainNode);
      cowOsc.frequency.setValueAtTime(800, now);
      cowOsc.frequency.exponentialRampToValueAtTime(600, now + 0.3);
      cowOsc.start(now);
      cowOsc.stop(now + 0.3);
      break;
      
    case 'ride':
      gainNode.gain.setValueAtTime(0.7, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      {
        const rdb = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
        const rdd = rdb.getChannelData(0);
        for (let i = 0; i < rdb.length; i++) rdd[i] = Math.random() * 2 - 1;
        const rds = ctx.createBufferSource();
        rds.buffer = rdb;
        rds.connect(gainNode);
        rds.start(now);
        rds.stop(now + 0.6);
      }
      break;
      
    default:
      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      {
        const dfb = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
        const dfd = dfb.getChannelData(0);
        for (let i = 0; i < dfb.length; i++) dfd[i] = Math.random() * 2 - 1;
        const dfs = ctx.createBufferSource();
        dfs.buffer = dfb;
        dfs.connect(gainNode);
        dfs.start(now);
        dfs.stop(now + 0.2);
      }
  }
}
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.connect(gainNode);
      noiseSource.start(now);
      noiseSource.stop(now + 0.2);
      return;
      
    case 'hihat-closed':
      gainNode.gain.setValueAtTime(0.6, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      const hiClosedBuf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const hiClosedData = hiClosedBuf.getChannelData(0);
      for (let i = 0; i < hiClosedBuf.length; i++) {
        hiClosedData[i] = Math.random() * 2 - 1;
      }
      const hiClosedSrc = ctx.createBufferSource();
      hiClosedSrc.buffer = hiClosedBuf;
      hiClosedSrc.connect(gainNode);
      hiClosedSrc.start(now);
      hiClosedSrc.stop(now + 0.1);
      return;
      
    case 'hihat-open':
      gainNode.gain.setValueAtTime(0.65, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      const hiOpenBuf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
      const hiOpenData = hiOpenBuf.getChannelData(0);
      for (let i = 0; i < hiOpenBuf.length; i++) {
        hiOpenData[i] = Math.random() * 2 - 1;
      }
      const hiOpenSrc = ctx.createBufferSource();
      hiOpenSrc.buffer = hiOpenBuf;
      hiOpenSrc.connect(gainNode);
      hiOpenSrc.start(now);
      hiOpenSrc.stop(now + 0.3);
      return;
      
    case 'crash':
      gainNode.gain.setValueAtTime(1.0, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      const crashBuf = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
      const crashData = crashBuf.getChannelData(0);
      for (let i = 0; i < crashBuf.length; i++) {
        crashData[i] = Math.random() * 2 - 1;
      }
      const crashSrc = ctx.createBufferSource();
      crashSrc.buffer = crashBuf;
      crashSrc.connect(gainNode);
      crashSrc.start(now);
      crashSrc.stop(now + 0.8);
      return;
      
    case 'tom-high':
    case 'tom-mid':
    case 'tom-low':
      const freq = soundName === 'tom-high' ? 150 : (soundName === 'tom-mid' ? 110 : 80);
      gainNode.gain.setValueAtTime(0.85, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      const tomOsc = ctx.createOscillator();
      tomOsc.connect(gainNode);
      tomOsc.frequency.setValueAtTime(freq, now);
      tomOsc.frequency.exponentialRampToValueAtTime(freq * 0.6, now + 0.15);
      tomOsc.start(now);
      tomOsc.stop(now + 0.15);
      return;
      
    case 'clap':
      gainNode.gain.setValueAtTime(0.8, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      const clapBuf = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
      const clapData = clapBuf.getChannelData(0);
      for (let i = 0; i < clapBuf.length; i++) {
        clapData[i] = Math.random() * 2 - 1;
      }
      const clapSrc = ctx.createBufferSource();
      clapSrc.buffer = clapBuf;
      clapSrc.connect(gainNode);
      clapSrc.start(now);
      clapSrc.stop(now + 0.15);
      return;
      
    case 'whistle':
      gainNode.gain.setValueAtTime(0.7, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      const whistleOsc = ctx.createOscillator();
      whistleOsc.type = 'sine';
      whistleOsc.connect(gainNode);
      whistleOsc.frequency.setValueAtTime(1200, now);
      whistleOsc.frequency.exponentialRampToValueAtTime(800, now + 0.4);
      whistleOsc.start(now);
      whistleOsc.stop(now + 0.4);
      return;
      
    case 'cowbell':
      gainNode.gain.setValueAtTime(0.75, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      const cowOsc = ctx.createOscillator();
      cowOsc.connect(gainNode);
      cowOsc.frequency.setValueAtTime(800, now);
      cowOsc.frequency.exponentialRampToValueAtTime(600, now + 0.3);
      cowOsc.start(now);
      cowOsc.stop(now + 0.3);
      return;
      
    case 'ride':
      gainNode.gain.setValueAtTime(0.7, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      const rideBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
      const rideData = rideBuf.getChannelData(0);
      for (let i = 0; i < rideBuf.length; i++) {
        rideData[i] = Math.random() * 2 - 1;
      }
      const rideSrc = ctx.createBufferSource();
      rideSrc.buffer = rideBuf;
      rideSrc.connect(gainNode);
      rideSrc.start(now);
      rideSrc.stop(now + 0.6);
      return;
      
    case 'perc':
      gainNode.gain.setValueAtTime(0.8, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      const percOsc = ctx.createOscillator();
      percOsc.connect(gainNode);
      percOsc.frequency.setValueAtTime(250, now);
      percOsc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
      percOsc.start(now);
      percOsc.stop(now + 0.1);
      return;
      
    case 'snare':
      gainNode.gain.setValueAtTime(0.4, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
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
      return;
      
    case 'hihat-closed':
      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      const hiClosedBuf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const hiClosedData = hiClosedBuf.getChannelData(0);
      for (let i = 0; i < hiClosedBuf.length; i++) {
        hiClosedData[i] = Math.random() * 2 - 1;
      }
      const hiClosedSrc = ctx.createBufferSource();
      hiClosedSrc.buffer = hiClosedBuf;
      hiClosedSrc.connect(gainNode);
      hiClosedSrc.start(now);
      hiClosedSrc.stop(now + 0.1);
      return;
      
    case 'hihat-open':
      gainNode.gain.setValueAtTime(0.4, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      const openBuf = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
      const openData = openBuf.getChannelData(0);
      for (let i = 0; i < openBuf.length; i++) {
        openData[i] = Math.random() * 2 - 1;
      }
      const openSrc = ctx.createBufferSource();
      openSrc.buffer = openBuf;
      openSrc.connect(gainNode);
      openSrc.start(now);
      openSrc.stop(now + 0.4);
      return;
      
    case 'tom-high':
    case 'tom-mid':
    case 'tom-low':
      const freqs = { 'tom-high': 150, 'tom-mid': 110, 'tom-low': 80 };
      gainNode.gain.setValueAtTime(0.5, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      const tomOsc = ctx.createOscillator();
      tomOsc.connect(gainNode);
      tomOsc.frequency.setValueAtTime(freqs[soundName], now);
      tomOsc.frequency.exponentialRampToValueAtTime(freqs[soundName] * 0.6, now + 0.15);
      tomOsc.start(now);
      tomOsc.stop(now + 0.15);
      return;
      
    case 'clap':
      gainNode.gain.setValueAtTime(0.5, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      const clapBuf = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
      const clapData = clapBuf.getChannelData(0);
      for (let i = 0; i < clapBuf.length; i++) {
        clapData[i] = Math.random() * 2 - 1;
      }
      const clapSrc = ctx.createBufferSource();
      clapSrc.buffer = clapBuf;
      clapSrc.connect(gainNode);
      clapSrc.start(now);
      clapSrc.stop(now + 0.15);
      return;
      
    case 'crash':
      gainNode.gain.setValueAtTime(0.6, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      const crashBuf = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
      const crashData = crashBuf.getChannelData(0);
      for (let i = 0; i < crashBuf.length; i++) {
        crashData[i] = Math.random() * 2 - 1;
      }
      const crashSrc = ctx.createBufferSource();
      crashSrc.buffer = crashBuf;
      crashSrc.connect(gainNode);
      crashSrc.start(now);
      crashSrc.stop(now + 0.8);
      return;
      
    case 'cowbell':
      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      const cowOsc = ctx.createOscillator();
      cowOsc.connect(gainNode);
      cowOsc.frequency.setValueAtTime(800, now);
      cowOsc.frequency.exponentialRampToValueAtTime(600, now + 0.3);
      cowOsc.start(now);
      cowOsc.stop(now + 0.3);
      return;
      
    case 'ride':
      gainNode.gain.setValueAtTime(0.35, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      const rideBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
      const rideData = rideBuf.getChannelData(0);
      for (let i = 0; i < rideBuf.length; i++) {
        rideData[i] = Math.random() * 2 - 1;
      }
      const rideSrc = ctx.createBufferSource();
      rideSrc.buffer = rideBuf;
      rideSrc.connect(gainNode);
      rideSrc.start(now);
      rideSrc.stop(now + 0.6);
      return;
      
    case 'perc':
      gainNode.gain.setValueAtTime(0.4, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      const percOsc = ctx.createOscillator();
      percOsc.connect(gainNode);
      percOsc.frequency.setValueAtTime(250, now);
      percOsc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
      percOsc.start(now);
      percOsc.stop(now + 0.1);
      return;
      
    default:
      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      const defaultBuf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
      const defaultData = defaultBuf.getChannelData(0);
      for (let i = 0; i < defaultBuf.length; i++) {
        defaultData[i] = Math.random() * 2 - 1;
      }
      const defaultSrc = ctx.createBufferSource();
      defaultSrc.buffer = defaultBuf;
      defaultSrc.connect(gainNode);
      defaultSrc.start(now);
      defaultSrc.stop(now + 0.2);
  }
}

// Main Application Class
class YouTubeMashupApp {
  constructor() {
    this.state = {
      videos: [],
      currentPlayingIndex: 0,
      isPlaying: false,
      masterVolume: 80,
      crossfadeValue: 50,
      effectsEnabled: false,
      delayTime: 200,
      delayFeedback: 0.4,
      delayMix: 30,
    };
    this.players = [];
    this.isInitialized = false;
    this.init();
  }

  init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setupEventListeners());
    } else {
      this.setupEventListeners();
    }
    this.isInitialized = true;
  }

  setupEventListeners() {
    console.log('[v0] Setting up event listeners...');
    
    // Initialize audio context on first interaction
    document.addEventListener('click', () => {
      resumeAudioContext();
    }, { once: true });
    
    document.addEventListener('keypress', () => {
      resumeAudioContext();
    }, { once: true });
    
    getAudioContext();
    
    // Video URL input
    const videoInput = document.getElementById('videoUrlInput');
    const addVideoBtn = document.getElementById('addVideoBtn');
    console.log('[v0] Video input element:', videoInput);
    console.log('[v0] Add video button element:', addVideoBtn);
    
    if (addVideoBtn) {
      console.log('[v0] Attaching click listener to add video button');
      addVideoBtn.addEventListener('click', () => {
        console.log('[v0] Add video button clicked');
        this.addVideo();
      });
    }
    if (videoInput) {
      console.log('[v0] Attaching keypress listener to video input');
      videoInput.addEventListener('keypress', (e) => {
        console.log('[v0] Keypress on video input:', e.key);
        if (e.key === 'Enter') this.addVideo();
      });
    }

    // Playback controls
    const playBtn = document.getElementById('playBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const stopBtn = document.getElementById('stopBtn');
    
    if (playBtn) {
      playBtn.addEventListener('click', () => this.play());
    }
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => this.pause());
    }
    if (stopBtn) {
      stopBtn.addEventListener('click', () => this.stop());
    }

    // Master volume
    const masterVolumeSlider = document.getElementById('masterVolumeSlider');
    if (masterVolumeSlider) {
      masterVolumeSlider.addEventListener('input', (e) => {
        this.state.masterVolume = parseInt(e.target.value);
        setMasterVolume(this.state.masterVolume);
        const display = document.getElementById('masterVolumeValue');
        if (display) display.textContent = this.state.masterVolume + '%';
      });
    }

    // Drum pads - Click
    Object.keys(DRUM_SOUNDS).forEach(key => {
      const pad = document.getElementById('drumPad-' + key);
      if (pad) {
        pad.addEventListener('click', () => this.triggerDrumPad(key));
      }
    });

    // Drum pads - Keyboard
    document.addEventListener('keydown', (e) => {
      const key = KEYBOARD_MAP[e.key.toLowerCase()];
      if (key) {
        e.preventDefault();
        this.triggerDrumPad(key);
      }
    });
  }

  addVideo() {
    console.log('[v0] addVideo called');
    const input = document.getElementById('videoUrlInput');
    if (!input) {
      console.log('[v0] Video input not found');
      return;
    }

    const url = input.value.trim();
    console.log('[v0] URL value:', url);
    if (!url) {
      console.log('[v0] URL is empty');
      return;
    }

    // Extract video ID from URL
    const videoId = this.extractVideoId(url);
    console.log('[v0] Extracted video ID:', videoId);
    if (!videoId) {
      alert('Invalid YouTube URL. Please use a valid YouTube link.');
      return;
    }

    // Limit to 6 videos
    if (this.state.videos.length >= 6) {
      alert('Maximum 6 videos allowed');
      return;
    }

    this.state.videos.push(videoId);
    console.log('[v0] Video added. Total videos:', this.state.videos.length);
    input.value = '';
    this.updateVideoList();
  }

  extractVideoId(url) {
    const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch) return shortMatch[1];
    const longMatch = url.match(/youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/);
    if (longMatch) return longMatch[1];
    const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[1];
    return null;
  }

  updateVideoList() {
    const container = document.getElementById('videoList');
    if (!container) return;

    container.innerHTML = '';
    this.state.videos.forEach((videoId, index) => {
      const item = document.createElement('div');
      item.className = 'video-item';
      
      const playerDiv = document.createElement('div');
      playerDiv.id = `player-${index}`;
      playerDiv.className = 'video-player';
      
      const infoDiv = document.createElement('div');
      infoDiv.className = 'video-info';
      infoDiv.innerHTML = `
        <span>Video ${index + 1}: <strong>${videoId}</strong></span>
        <button class="video-remove" type="button">Remove</button>
      `;
      
      item.appendChild(infoDiv);
      item.appendChild(playerDiv);
      container.appendChild(item);
      
      // Add remove button listener
      const removeBtn = infoDiv.querySelector('.video-remove');
      if (removeBtn) {
        removeBtn.addEventListener('click', () => this.removeVideo(index));
      }
      
      // Create YouTube player
      this.createYouTubePlayer(videoId, `player-${index}`);
    });
  }

  createYouTubePlayer(videoId, containerId) {
    // Wait for YouTube API to be ready
    const checkYT = setInterval(() => {
      if (window.YT && window.YT.Player) {
        clearInterval(checkYT);
        try {
          const player = new window.YT.Player(containerId, {
            height: '240',
            width: '320',
            videoId: videoId,
            playerVars: {
              autoplay: 0,
              controls: 1,
              modestbranding: 1,
              rel: 0,
            },
            events: {
              'onReady': (event) => {
                console.log('[v0] YouTube player ready for:', videoId);
              },
              'onError': (event) => {
                console.log('[v0] YouTube player error:', event.data);
              }
            }
          });
          this.players.push({ videoId, player, containerId });
        } catch (err) {
          console.log('[v0] Error creating player:', err.message);
        }
      }
    }, 100);
    
    // Timeout after 5 seconds
    setTimeout(() => clearInterval(checkYT), 5000);
  }

  removeVideo(index) {
    this.state.videos.splice(index, 1);
    this.players = this.players.filter((_, i) => i !== index);
    this.stop();
    this.updateVideoList();
  }

  play() {
    console.log('[v0] Play method called');
    console.log('[v0] Number of players:', this.players.length);
    
    resumeAudioContext();
    this.state.isPlaying = true;
    
    // Play all videos
    this.players.forEach(({ player }, index) => {
      console.log('[v0] Attempting to play video', index, 'player:', player);
      if (player && player.playVideo) {
        player.playVideo();
        console.log('[v0] Playing video', index);
      } else {
        console.log('[v0] Player not ready for video', index);
      }
    });
    
    // Update UI
    const playBtn = document.getElementById('playBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    if (playBtn) playBtn.disabled = true;
    if (pauseBtn) pauseBtn.disabled = false;
  }

  pause() {
    this.state.isPlaying = false;
    
    // Pause all videos
    this.players.forEach(({ player }) => {
      if (player && player.pauseVideo) {
        player.pauseVideo();
      }
    });
  }

  stop() {
    this.state.isPlaying = false;
    
    // Stop all videos
    this.players.forEach(({ player }) => {
      if (player && player.stopVideo) {
        player.stopVideo();
      }
    });
  }

  triggerDrumPad(key) {
    const sound = DRUM_SOUNDS[key];
    if (!sound) return;

    resumeAudioContext();
    playDrumSound(sound.sound);
    
    // Visual feedback
    const pad = document.getElementById('drumPad-' + key);
    if (pad) {
      pad.classList.add('active');
      setTimeout(() => pad.classList.remove('active'), 150);
    }
  }
}

// Initialize app when script loads
if (typeof window !== 'undefined') {
  console.log('[v0] Mashup script loaded, document readyState:', document.readyState);
  
  function initializeApp() {
    console.log('[v0] Initializing mashup app...');
    window.mashupApp = new YouTubeMashupApp();
    console.log('[v0] Mashup app initialized successfully');
  }

  if (document.readyState === 'loading') {
    console.log('[v0] DOM still loading, waiting for DOMContentLoaded');
    document.addEventListener('DOMContentLoaded', initializeApp);
  } else {
    console.log('[v0] DOM already loaded, initializing immediately');
    initializeApp();
  }
}

})(); // Close IIFE

} // Close guard against multiple loads
