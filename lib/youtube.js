export function videoId(text) {
  try {
    const url = new URL(text.trim().replace(/^(?!https?:\/\/)/i, "https://"));
    if (!/^https?:$/.test(url.protocol)) return null;
    const host = url.hostname.replace(/^www\./, "");
    const [, type, id] = url.pathname.split("/");
    const value =
      host === "youtu.be"
        ? type
        : [
              "youtube.com",
              "m.youtube.com",
              "music.youtube.com",
              "youtube-nocookie.com",
            ].includes(host)
          ? type === "watch"
            ? url.searchParams.get("v")
            : ["embed", "shorts", "live"].includes(type)
              ? id
              : null
          : null;
    return /^[\w-]{11}$/.test(value || "") ? value : null;
  } catch {
    return null;
  }
}
let loading;
export function youtube() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!loading)
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const previous = window.onYouTubeIframeAPIReady;
      const timer = setTimeout(fail, 15000);
      function fail() {
        clearTimeout(timer);
        script.remove();
        loading = null;
        window.onYouTubeIframeAPIReady = previous;
        reject(
          Error(
            "YouTube could not connect. Check your network or content blocker and retry.",
          ),
        );
      }
      window.onYouTubeIframeAPIReady = () => {
        clearTimeout(timer);
        resolve(window.YT);
        previous?.();
      };
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = fail;
      document.head.append(script);
    });
  return loading;
}
export const errors = {
  2: "Invalid video ID.",
  5: "HTML5 playback failed. Try another browser.",
  100: "Video unavailable, private or removed.",
  101: "Embedding disabled or restricted. Choose another video.",
  150: "Embedding disabled or restricted. Choose another video.",
  153: "Missing referring origin. Open the studio directly and allow the YouTube referrer.",
};
export function level(d, s) {
  const angle = (s.cross * Math.PI) / 200;
  const gain =
    d.side === "A" ? Math.cos(angle) : d.side === "B" ? Math.sin(angle) : 1;
  return s.mute || d.mute || (s.solo && s.solo !== d.key)
    ? 0
    : Math.round(((d.volume * s.master) / 100) * gain * d.fade);
}
export function visible(player) {
  const r = player.getIframe().getBoundingClientRect();
  return (
    !document.hidden &&
    r.width > 0 &&
    r.height > 0 &&
    Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top)) *
      Math.max(0, Math.min(innerWidth, r.right) - Math.max(0, r.left)) >
      (r.height * r.width) / 2
  );
}
