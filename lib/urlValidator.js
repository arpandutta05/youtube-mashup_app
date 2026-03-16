import { YOUTUBE_URL_REGEX } from './constants.js';

export function extractVideoId(url) {
  if (!url || typeof url !== 'string') return null;

  // Handle youtu.be format
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];

  // Handle youtube.com format
  const longMatch = url.match(/youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/);
  if (longMatch) return longMatch[1];

  // Handle youtube.com/shorts format
  const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch) return shortsMatch[1];

  return null;
}

export function isValidYoutubeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return YOUTUBE_URL_REGEX.test(url) && extractVideoId(url) !== null;
}

export function getVideoTitle(videoId) {
  // This would normally fetch from YouTube API, but for demo purposes
  // we'll use the video ID as the title
  return `Video ${videoId.substring(0, 6)}`;
}
