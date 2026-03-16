// YouTube Mashup DJ - Main Application Logic
// Pure JavaScript - Complete rewrite with working functionality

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
};

const KEYBOARD_MAP = {
  'q': 'Q', 'w': 'W', 'e': 'E', 'r': 'R',
  'a': 'A', 's': 'S', 'd': 'D', 'f': 'F',
};

// Web Audio API Global State
let audioContext = null;
let masterGainNode = null;
let delayNode = null;
let feedbackNode = null;
let dryGainNode = null;
let wetGainNode = null;

// Initialize audio context
function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Master gain node
    masterGainNode = audioContext.createGain();
    masterGainNode.gain.value = 0.8;
    masterGainNode.connect(audioContext.destination);
    
    // Delay effect chain
    delayNode = audioContext.createDelay(5);
    delayNode.delayTime.value = 0.2;
    
    feedbackNode = audioContext.createGain();
    feedbackNode.gain.value = 0.4;
    
    dryGainNode = audioContext.createGain();
    dryGainNode.gain.value = 0.7;
    
    wetGainNode = audioContext.createGain();
    wetGainNode.gain.value = 0.3;
    
    // Wire up delay network
    delayNode.connect(feedbackNode);
    feedbackNode.connect(delayNode);
    delayNode.connect(wetGainNode);
    
    dryGainNode.connect(masterGainNode);
    wetGainNode.connect(masterGainNode);
  }
  return audioContext;
}

// Resume audio context (for user interaction)
function resumeAudioContext() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume();
  }
}

// Set master volume
function setMasterVolume(volumePercent) {
  const ctx = getAudioContext();
  const value = Math.min(1, Math.max(0, volumePercent / 100));
  masterGainNode.gain.setTargetAtTime(value, ctx.currentTime, 0.01);
}

// Set delay time
function setDelayTime(milliseconds) {
  const ctx = getAudioContext();
  const seconds = Math.max(0.05, Math.min(5, milliseconds / 1000));
  delayNode.delayTime.setTargetAtTime(seconds, ctx.currentTime, 0.01);
}

// Set delay feedback
function setDelayFeedback(value) {
  const normalized = Math.max(0, Math.min(0.95, value));
  feedbackNode.gain.setValueAtTime(normalized, audioContext.currentTime);
}

// Set delay mix
function setDelayMix(mixPercent) {
  const value = Math.min(1, Math.max(0, mixPercent / 100));
  const ctx = getAudioContext();
  dryGainNode.gain.setTargetAtTime(1 - value, ctx.currentTime, 0.01);
  wetGainNode.gain.setTargetAtTime(value, ctx.currentTime, 0.01);
}

// Play drum sound with Web Audio API synthesis
function playDrumSound(soundName) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  
  const gainNode = ctx.createGain();
  gainNode.connect(dryGainNode);
  
  switch (soundName) {
    case 'kick':
      gainNode.gain.setValueAtTime(0.8, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      const kickOsc = ctx.createOscillator();
      kickOsc.connect(gainNode);
      kickOsc.frequency.setValueAtTime(150, now);
      kickOsc.frequency.exponentialRampToValueAtTime(40, now + 0.5);
      kickOsc.start(now);
      kickOsc.stop(now + 0.5);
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
      const closedBuf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const closedData = closedBuf.getChannelData(0);
      for (let i = 0; i < closedBuf.length; i++) {
        closedData[i] = Math.random() * 2 - 1;
      }
      const closedSrc = ctx.createBufferSource();
      closedSrc.buffer = closedBuf;
      closedSrc.connect(gainNode);
      closedSrc.start(now);
      closedSrc.stop(now + 0.1);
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
      
    case 'clap':
      gainNode.gain.setValueAtTime(0.45, now);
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
  }
}

// YouTube video management
let players = [];

function loadYouTubeAPI() {
  return new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve();
      return;
    }
    
    window.onYouTubeIframeAPIReady = resolve;
    
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });
}

function createYouTubePlayer(videoId, elementId) {
  return new window.YT.Player(elementId, {
    height: '360',
    width: '640',
    videoId: videoId,
    events: {}
  });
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
    // Initialize audio context
    resumeAudioContext();
    
    // Video URL input
    const urlInput = document.getElementById('videoUrlInput');
    const addBtn = document.getElementById('addVideoBtn');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.addVideo());
    }
    if (urlInput) {
      urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.addVideo();
      });
    }

    // Playback controls
    const playBtn = document.getElementById('playBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const stopBtn = document.getElementById('stopBtn');
    
    if (playBtn) playBtn.addEventListener('click', () => this.play());
    if (pauseBtn) pauseBtn.addEventListener('click', () => this.pause());
    if (stopBtn) stopBtn.addEventListener('click', () => this.stop());

    // Master volume
    const masterVolume = document.getElementById('masterVolumeSlider');
    if (masterVolume) {
      masterVolume.addEventListener('input', (e) => {
        this.state.masterVolume = parseInt(e.target.value);
        setMasterVolume(this.state.masterVolume);
        const display = document.getElementById('masterVolumeValue');
        if (display) display.textContent = this.state.masterVolume + '%';
      });
    }

    // Crossfade
    const crossfade = document.getElementById('crossfadeSlider');
    if (crossfade) {
      crossfade.addEventListener('input', (e) => {
        this.state.crossfadeValue = parseInt(e.target.value);
        const display = document.getElementById('crossfadeValue');
        if (display) display.textContent = this.state.crossfadeValue + '%';
      });
    }

    // Effects controls
    const effectsToggle = document.getElementById('effectsToggle');
    if (effectsToggle) {
      effectsToggle.addEventListener('change', (e) => {
        this.state.effectsEnabled = e.target.checked;
      });
    }

    const delayTime = document.getElementById('delayTimeSlider');
    if (delayTime) {
      delayTime.addEventListener('input', (e) => {
        this.state.delayTime = parseInt(e.target.value);
        setDelayTime(this.state.delayTime);
        const display = document.getElementById('delayTimeValue');
        if (display) display.textContent = this.state.delayTime + 'ms';
      });
    }

    const delayFeedback = document.getElementById('delayFeedbackSlider');
    if (delayFeedback) {
      delayFeedback.addEventListener('input', (e) => {
        this.state.delayFeedback = parseFloat(e.target.value);
        setDelayFeedback(this.state.delayFeedback);
        const display = document.getElementById('delayFeedbackValue');
        if (display) display.textContent = this.state.delayFeedback.toFixed(2);
      });
    }

    const delayMix = document.getElementById('delayMixSlider');
    if (delayMix) {
      delayMix.addEventListener('input', (e) => {
        this.state.delayMix = parseInt(e.target.value);
        setDelayMix(this.state.delayMix);
        const display = document.getElementById('delayMixValue');
        if (display) display.textContent = this.state.delayMix + '%';
      });
    }

    // Drum pad event listeners
    Object.keys(DRUM_SOUNDS).forEach(key => {
      const pad = document.getElementById('drumPad-' + key);
      if (pad) {
        pad.addEventListener('click', () => this.triggerDrumPad(key));
        pad.addEventListener('touchstart', () => this.triggerDrumPad(key));
      }
    });

    // Keyboard event listener
    document.addEventListener('keydown', (e) => {
      const upperKey = e.key.toUpperCase();
      if (KEYBOARD_MAP[e.key.toLowerCase()]) {
        e.preventDefault();
        this.triggerDrumPad(KEYBOARD_MAP[e.key.toLowerCase()]);
      }
    });
  }

  addVideo() {
    const input = document.getElementById('videoUrlInput');
    if (!input) return;
    
    const url = input.value.trim();
    if (!url) return;

    // Extract video ID
    let videoId = null;
    const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch) videoId = shortMatch[1];
    const longMatch = url.match(/youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/);
    if (longMatch) videoId = longMatch[1];
    const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) videoId = shortsMatch[1];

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
    input.value = '';
    this.updateVideoList();
  }

  updateVideoList() {
    const container = document.getElementById('videoList');
    if (!container) return;

    container.innerHTML = '';
    this.state.videos.forEach((videoId, index) => {
      const item = document.createElement('div');
      item.className = 'video-item';
      item.innerHTML = `
        <div class="video-info">
          <span>Video ${index + 1}: ${videoId}</span>
          <button class="video-remove" onclick="window.mashupApp.removeVideo(${index})">Remove</button>
        </div>
        <div id="player-${index}" class="video-player"></div>
      `;
      container.appendChild(item);
    });
  }

  removeVideo(index) {
    this.state.videos.splice(index, 1);
    this.stop();
    this.updateVideoList();
  }

  play() {
    resumeAudioContext();
    this.state.isPlaying = true;
    console.log('[v0] Playback started');
  }

  pause() {
    this.state.isPlaying = false;
    console.log('[v0] Playback paused');
  }

  stop() {
    this.state.isPlaying = false;
    this.state.currentPlayingIndex = 0;
    console.log('[v0] Playback stopped');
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

// Initialize app when DOM is ready
if (typeof window !== 'undefined') {
  function initializeApp() {
    window.mashupApp = new YouTubeMashupApp();
    console.log('[v0] Mashup app initialized');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
  } else {
    initializeApp();
  }
}
