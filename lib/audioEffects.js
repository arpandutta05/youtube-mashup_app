// Web Audio API effects and mixing

let audioContext = null;
let masterGainNode = null;
let delayNode = null;
let feedbackGainNode = null;
let dryGainNode = null;
let wetGainNode = null;

export function initializeAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterGainNode = audioContext.createGain();
    masterGainNode.gain.value = 0.8;
    masterGainNode.connect(audioContext.destination);

    setupDelayEffect();
  }
  return audioContext;
}

function setupDelayEffect() {
  delayNode = audioContext.createDelay(500);
  feedbackGainNode = audioContext.createGain();
  dryGainNode = audioContext.createGain();
  wetGainNode = audioContext.createGain();

  // Delay connections
  delayNode.connect(feedbackGainNode);
  feedbackGainNode.connect(delayNode);
  delayNode.connect(wetGainNode);

  dryGainNode.connect(masterGainNode);
  wetGainNode.connect(masterGainNode);

  // Initial settings
  setDelayTime(200);
  setDelayFeedback(0.4);
  setDelayMix(30);
}

export function getMasterGainNode() {
  if (!masterGainNode) {
    initializeAudioContext();
  }
  return masterGainNode;
}

export function getDryGainNode() {
  if (!dryGainNode) {
    initializeAudioContext();
  }
  return dryGainNode;
}

export function getWetGainNode() {
  if (!wetGainNode) {
    initializeAudioContext();
  }
  return wetGainNode;
}

export function getDelayNode() {
  if (!delayNode) {
    initializeAudioContext();
  }
  return delayNode;
}

export function setMasterVolume(volumePercent) {
  const gainNode = getMasterGainNode();
  gainNode.gain.setTargetAtTime(volumePercent / 100, audioContext.currentTime, 0.01);
}

export function setDelayTime(timeMs) {
  const delay = getDelayNode();
  delay.delayTime.setTargetAtTime(timeMs / 1000, audioContext.currentTime, 0.01);
}

export function setDelayFeedback(feedback) {
  if (!feedbackGainNode) {
    initializeAudioContext();
  }
  feedbackGainNode.gain.setTargetAtTime(feedback, audioContext.currentTime, 0.01);
}

export function setDelayMix(mixPercent) {
  const dryLevel = 1 - (mixPercent / 100);
  const wetLevel = mixPercent / 100;

  dryGainNode.gain.setTargetAtTime(dryLevel, audioContext.currentTime, 0.01);
  wetGainNode.gain.setTargetAtTime(wetLevel, audioContext.currentTime, 0.01);
}

export function createVideoGainNode() {
  const gainNode = audioContext.createGain();
  gainNode.gain.value = 1.0;
  return gainNode;
}

export function createCrossfadeGainNode() {
  const gainNode = audioContext.createGain();
  gainNode.gain.value = 0.5;
  return gainNode;
}

export function applyCrossfade(video1GainNode, video2GainNode, crossfadeValue) {
  // crossfadeValue: 0-100, where 0 = video1 full, 100 = video2 full
  const crossfadePercent = crossfadeValue / 100;
  const video1Volume = Math.cos(crossfadePercent * Math.PI / 2);
  const video2Volume = Math.sin(crossfadePercent * Math.PI / 2);

  video1GainNode.gain.setTargetAtTime(video1Volume, audioContext.currentTime, 0.01);
  video2GainNode.gain.setTargetAtTime(video2Volume, audioContext.currentTime, 0.01);
}

export function setVideoVolume(gainNode, volumePercent) {
  gainNode.gain.setTargetAtTime(volumePercent / 100, audioContext.currentTime, 0.01);
}

export function resumeAudioContext() {
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume();
  }
}
