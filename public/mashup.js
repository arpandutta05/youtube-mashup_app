// YouTube Mashup DJ - Main Application Logic
// Pure JavaScript (no imports, using global variables)

// Simple constants - duplicated to avoid module imports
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
  V: { name: 'Perc', sound: 'perc', color: '#FF1493', key: 'V' },
};

const KEYBOARD_MAP = {
  'q': 'Q', 'w': 'W', 'e': 'E', 'r': 'R',
  'a': 'A', 's': 'S', 'd': 'D', 'f': 'F',
  'z': 'Z', 'x': 'X', 'c': 'C', 'v': 'V',
};

const YOUTUBE_URL_REGEX = /^(https?:\/\/)?(www\.)?youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\//;
const INITIAL_STATE = {
  videos: [],
  currentPlayingIndex: 0,
  isPlaying: false,
  masterVolume: 80,
  crossfadeValue: 50,
  effectsEnabled: false,
  delayTime: 200,
  delayFeedback: 0.4,
  delayMix: 30,
  beatSyncEnabled: false,
};

// URL Validation Functions
function extractVideoId(url) {
  if (!url || typeof url !== 'string') return null;
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];
  const longMatch = url.match(/youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/);
  if (longMatch) return longMatch[1];
  const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch) return shortsMatch[1];
  return null;
}

function isValidYoutubeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return YOUTUBE_URL_REGEX.test(url) && extractVideoId(url) !== null;
}

// Audio Context & Effects
let audioContext = null;
let masterGainNode = null;

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterGainNode = audioContext.createGain();
    masterGainNode.gain.value = 0.8;
    masterGainNode.connect(audioContext.destination);
  }
  return audioContext;
}

function setMasterVolume(volumePercent) {
  const ctx = getAudioContext();
  masterGainNode.gain.setTargetAtTime(volumePercent / 100, ctx.currentTime, 0.01);
}

// Drum Sound Generation
function playDrumSound(soundName) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const gainNode = ctx.createGain();
  gainNode.connect(masterGainNode);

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
      
    case 'tom-high':
    case 'tom-mid':
    case 'tom-low':
      const freq = soundName === 'tom-high' ? 150 : (soundName === 'tom-mid' ? 110 : 80);
      gainNode.gain.setValueAtTime(0.5, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      const tomOsc = ctx.createOscillator();
      tomOsc.connect(gainNode);
      tomOsc.frequency.setValueAtTime(freq, now);
      tomOsc.frequency.exponentialRampToValueAtTime(freq * 0.6, now + 0.15);
      tomOsc.start(now);
      tomOsc.stop(now + 0.15);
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

function resumeAudioContext() {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
}

class YouTubeMashupApp {
  constructor() {
    this.state = { ...INITIAL_STATE };
    this.players = [];
    this.videoElements = {};
    this.gainNodes = {};
    this.isInitialized = false;
    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setupEventListeners());
    } else {
      this.setupEventListeners();
    }
    this.isInitialized = true;
  }

  setupEventListeners() {
    // Video input form
    const addVideoBtn = document.getElementById('addVideoBtn');
    const videoUrlInput = document.getElementById('videoUrlInput');
    const videosList = document.getElementById('videosList');

    if (addVideoBtn) {
      addVideoBtn.addEventListener('click', () => this.handleAddVideo(videoUrlInput.value));
    }

    if (videoUrlInput) {
      videoUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.handleAddVideo(videoUrlInput.value);
        }
      });
    }

    // Playback controls
    document.getElementById('playBtn')?.addEventListener('click', () => this.play());
    document.getElementById('pauseBtn')?.addEventListener('click', () => this.pause());
    document.getElementById('stopBtn')?.addEventListener('click', () => this.stop());

    // Master volume
    document.getElementById('masterVolumeSlider')?.addEventListener('input', (e) => {
      this.state.masterVolume = parseInt(e.target.value);
      setMasterVolume(this.state.masterVolume);
      document.getElementById('masterVolumeValue').textContent = this.state.masterVolume + '%';
    });

    // Crossfade
    document.getElementById('crossfadeSlider')?.addEventListener('input', (e) => {
      this.state.crossfadeValue = parseInt(e.target.value);
      this.applyCrossfade();
      document.getElementById('crossfadeValue').textContent = this.state.crossfadeValue + '%';
    });

    // Effects controls
    document.getElementById('effectsToggle')?.addEventListener('change', (e) => {
      this.state.effectsEnabled = e.target.checked;
    });

    document.getElementById('delayTimeSlider')?.addEventListener('input', (e) => {
      this.state.delayTime = parseInt(e.target.value);
      setDelayTime(this.state.delayTime);
      document.getElementById('delayTimeValue').textContent = this.state.delayTime + 'ms';
    });

    document.getElementById('delayFeedbackSlider')?.addEventListener('input', (e) => {
      this.state.delayFeedback = parseFloat(e.target.value);
      setDelayFeedback(this.state.delayFeedback);
      document.getElementById('delayFeedbackValue').textContent = this.state.delayFeedback.toFixed(2);
    });

    document.getElementById('delayMixSlider')?.addEventListener('input', (e) => {
      this.state.delayMix = parseInt(e.target.value);
      setDelayMix(this.state.delayMix);
      document.getElementById('delayMixValue').textContent = this.state.delayMix + '%';
    });

    // Drum kit
    this.setupDrumKit();

    // Keyboard controls for drums
    document.addEventListener('keydown', (e) => {
      const key = KEYBOARD_MAP[e.key.toLowerCase()];
      if (key && DRUM_SOUNDS[key]) {
        this.triggerDrumPad(key);
      }
    });
  }

  setupDrumKit() {
    const drumKitContainer = document.getElementById('drumKit');
    if (!drumKitContainer) return;

    Object.entries(DRUM_SOUNDS).forEach(([key, sound]) => {
      const pad = document.getElementById(`drum-${key}`);
      if (pad) {
        pad.addEventListener('mousedown', () => this.triggerDrumPad(key));
        pad.addEventListener('touchstart', (e) => {
          e.preventDefault();
          this.triggerDrumPad(key);
        });
      }
    });
  }

  triggerDrumPad(key) {
    const sound = DRUM_SOUNDS[key];
    if (!sound) return;

    resumeDrumAudio();
    playDrumSound(sound.sound);

    // Visual feedback
    const pad = document.getElementById(`drum-${key}`);
    if (pad) {
      pad.classList.add('active');
      setTimeout(() => pad.classList.remove('active'), 100);
    }
  }

  handleAddVideo(url) {
    if (!url.trim()) return;

    if (!isValidYoutubeUrl(url)) {
      alert('Please enter a valid YouTube URL');
      return;
    }

    if (this.state.videos.length >= 6) {
      alert('Maximum 6 videos allowed');
      return;
    }

    const videoId = extractVideoId(url);
    if (!videoId) return;

    const video = {
      id: videoId,
      url: url,
      title: `Video ${this.state.videos.length + 1}`,
      volume: 80,
      tempo: 1.0,
    };

    this.state.videos.push(video);
    document.getElementById('videoUrlInput').value = '';
    this.renderVideos();
    this.setupVideoControls();
  }

  renderVideos() {
    const videosList = document.getElementById('videosList');
    videosList.innerHTML = '';

    this.state.videos.forEach((video, index) => {
      const videoElement = document.createElement('div');
      videoElement.className = 'video-card';
      videoElement.innerHTML = `
        <div class="video-preview">
          <img src="https://img.youtube.com/vi/${video.id}/default.jpg" alt="${video.title}" />
        </div>
        <div class="video-info">
          <h3>${video.title}</h3>
          <div class="video-controls">
            <label>Volume: <span id="vol-${index}">${video.volume}%</span></label>
            <input type="range" id="volume-${index}" min="0" max="100" value="${video.volume}" class="volume-slider" />
            
            <label>Tempo: <span id="tempo-${index}">${video.tempo.toFixed(1)}x</span></label>
            <input type="range" id="tempo-${index}" min="0.5" max="2" step="0.1" value="${video.tempo}" class="tempo-slider" />
            
            <button class="remove-btn" data-index="${index}">Remove</button>
          </div>
        </div>
      `;
      videosList.appendChild(videoElement);
    });

    // Add event listeners for remove buttons
    document.querySelectorAll('.remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.removeVideo(parseInt(e.target.dataset.index));
      });
    });
  }

  setupVideoControls() {
    this.state.videos.forEach((video, index) => {
      const volumeSlider = document.getElementById(`volume-${index}`);
      const tempoSlider = document.getElementById(`tempo-${index}`);

      if (volumeSlider) {
        volumeSlider.addEventListener('input', (e) => {
          video.volume = parseInt(e.target.value);
          document.getElementById(`vol-${index}`).textContent = video.volume + '%';
          // Update actual playback volume if needed
        });
      }

      if (tempoSlider) {
        tempoSlider.addEventListener('input', (e) => {
          video.tempo = parseFloat(e.target.value);
          document.getElementById(`tempo-${index}`).textContent = video.tempo.toFixed(1) + 'x';
          // Update YouTube player playback rate
          if (this.players[index]) {
            this.players[index].setPlaybackRate(video.tempo);
          }
        });
      }
    });
  }

  removeVideo(index) {
    this.state.videos.splice(index, 1);
    this.renderVideos();
    this.setupVideoControls();
  }

  play() {
    resumeDrumAudio();
    resumeEffectsAudio();
    this.state.isPlaying = true;
    document.getElementById('playBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = false;
  }

  pause() {
    this.state.isPlaying = false;
    document.getElementById('playBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
  }

  stop() {
    this.state.isPlaying = false;
    this.state.videos.forEach((_, index) => {
      if (this.players[index]) {
        this.players[index].stopVideo?.();
      }
    });
    document.getElementById('playBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
  }

  applyCrossfade() {
    // Applies crossfade between video pairs
    if (this.state.videos.length < 2) return;

    const video1 = this.state.videos[0];
    const video2 = this.state.videos[1];
    const cfValue = this.state.crossfadeValue;

    // Apply fade-out to video1, fade-in to video2
    video1.volume = Math.max(0, 100 - cfValue);
    video2.volume = Math.min(100, cfValue);

    document.getElementById('vol-0').textContent = video1.volume + '%';
    document.getElementById('vol-1').textContent = video2.volume + '%';
  }
}

// Initialize app when script loads
if (typeof window !== 'undefined') {
  let mashupApp;
  
  function initializeApp() {
    mashupApp = new YouTubeMashupApp();
    getAudioContext(); // Initialize audio context
    window.mashupApp = mashupApp; // Expose globally for debugging
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
  } else {
    initializeApp();
  }
}
