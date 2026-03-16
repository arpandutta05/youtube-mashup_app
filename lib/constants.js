// Constants and configuration for the YouTube Mashup app

export const DRUM_SOUNDS = {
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

export const KEYBOARD_MAP = {
  'q': 'Q', 'w': 'W', 'e': 'E', 'r': 'R',
  'a': 'A', 's': 'S', 'd': 'D', 'f': 'F',
  'z': 'Z', 'x': 'X', 'c': 'C', 'v': 'V',
};

export const TEMPO_RANGE = { min: 0.5, max: 2.0, step: 0.1 };
export const VOLUME_RANGE = { min: 0, max: 100 };
export const DELAY_TIME_RANGE = { min: 50, max: 500 };
export const DELAY_FEEDBACK_RANGE = { min: 0, max: 0.8 };
export const DELAY_MIX_RANGE = { min: 0, max: 100 };

export const EFFECTS = {
  DELAY: 'delay',
  ECHO: 'echo',
  REVERB: 'reverb',
};

export const YOUTUBE_URL_REGEX = /^(https?:\/\/)?(www\.)?youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\//;

export const INITIAL_STATE = {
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
