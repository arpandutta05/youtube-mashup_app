import { useEffect, useRef, useState } from "react";
import { synth } from "../lib/sounds";

export default function StudioLoader({ onFinish }) {
  const stage = useRef(null);
  const [started, setStarted] = useState(false);
  const playback = useRef(null);

  useEffect(() => {
    function key(event) {
      if (!event.repeat && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        stage.current.querySelector("button")?.click();
      }
    }
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      const session = playback.current;
      if (!session) return;
      clearTimeout(session.end);
      clearInterval(session.timer);
      session.ctx?.close();
    };
  }, []);

  function start() {
    if (playback.current) return;
    setStarted(true);
    const session = { end: setTimeout(onFinish, 2000) };
    playback.current = session;
    // Fetch the console while the intro plays.
    import("./Studio").catch(() => {});
    let beat = 0;
    let engine;
    function strike() {
      stage.current.dataset.hit = beat % 2 ? "right" : "left";
      if (engine && !document.hidden) {
        const t = engine.ctx.currentTime;
        synth(engine, beat % 2 ? 1 : 0, false, t, 0.13);
        synth(engine, 2, false, t, 0.07);
        if (beat % 2) synth(engine, 2, false, t + 1 / 3, 0.045);
      }
      beat++;
      if (beat === 4) clearInterval(session.timer);
    }
    if (window.AudioContext) {
      try {
        const ctx = new AudioContext();
        session.ctx = ctx;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++)
          samples[i] = Math.random() * 2 - 1;
        engine = {
          ctx,
          noise,
          settings: { Kit: "Acoustic" },
          hits: new Set(),
          drumBus: ctx.destination,
        };
      } catch {
        // Keep the intro usable if the device cannot open an audio context.
      }
    }
    strike();
    session.timer = setInterval(strike, 500);
  }
  return (
    <main className="studioLoader" ref={stage}>
      {!started && (
        <button className="introTap" aria-label="Tap to play" onClick={start} />
      )}
      <svg
        viewBox="0 0 480 330"
        width="460"
        aria-hidden="true"
        stroke="#101528"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <defs>
          <linearGradient id="shell">
            <stop stopColor="#126091" />
            <stop offset=".32" stopColor="#39edec" />
            <stop offset="1" stopColor="#6553cc" />
          </linearGradient>
          <linearGradient id="brass">
            <stop stopColor="#de8734" />
            <stop offset=".43" stopColor="#fff5af" />
            <stop offset="1" stopColor="#eba445" />
          </linearGradient>
        </defs>
        <ellipse
          cx="240"
          cy="307"
          rx="204"
          ry="14"
          fill="#090e1c"
          stroke="none"
        />
        <path fill="#6850c8" d="M160 253 Q150 137 240 137 T320 253Z" />
        <path fill="#ffbe63" d="M209 149 Q240 230 271 149" />
        <g className="catHead">
          <path
            fill="none"
            stroke="#54e6ef"
            strokeWidth="13"
            d="M159 114 C139 -15 341 -15 321 114"
          />
          <path
            fill="#ffa54c"
            d="M171 83 174 24 213 52 Q240 45 267 52 L306 24 309 83 C350 201 130 201 171 83Z"
          />
          <path
            fill="#ff7785"
            stroke="none"
            d="M182 68 183 42 202 58 M298 68 297 42 278 58"
          />
          <path
            stroke="#c85926"
            strokeWidth="8"
            d="M222 56l3 12m15-14v18m18-16-3 12"
          />
          <path
            fill="#ffe7ae"
            stroke="none"
            d="M240 123 C170 100 197 164 240 157 C283 164 310 100 240 123"
          />
          <path
            fill="#161934"
            d="M181 88H299Q298 127 265 116Q252 115 247 95H233Q225 125 199 115Q184 112 181 88"
          />
          <path stroke="#77effc" d="M197 104l9-9m58 9 9-9" />
          <path d="M235 122h10l-5 5Z M226 133q7 8 14-4 7 12 14 4" fill="none" />
          {[false, true].map((r) => (
            <g
              key={String(r)}
              transform={r ? "translate(480 0) scale(-1 1)" : undefined}
            >
              <rect
                x="148"
                y="81"
                width="27"
                height="51"
                rx="12"
                fill="#393967"
              />
              <path stroke="#50ebee" d="M157 95v22" />
              <path d="M195 131l-22 4m24 3-18 8" strokeWidth="3" />
            </g>
          ))}
        </g>
        {[false, true].map((r) => (
          <g
            key={String(r)}
            transform={r ? "translate(480 0) scale(-1 1)" : undefined}
          >
            <path
              stroke="#93a9c8"
              fill="none"
              d="M74 126V305m-26 0 26-37 26 37"
            />
            <g transform={r ? "rotate(-5 74 157)" : "rotate(14 74 157)"}>
              <path
                fill="url(#brass)"
                d="M6 160Q12 152 59 147Q74 130 89 147Q136 152 142 160Q74 171 6 160Z"
              />
            </g>
            <path d="M190 176 120 194" strokeWidth="34" />
            <path d="M190 176 120 194" stroke="#856bf4" strokeWidth="24" />
            <g className={r ? "paw right" : "paw left"}>
              <path stroke="#ffd492" strokeWidth="8" d="M95 185 191 221" />
              <circle cx="191" cy="221" r="6" fill="#ffd492" stroke="none" />
              <circle cx="120" cy="194" r="18" fill="#ffb459" />
            </g>
            <path fill="url(#shell)" d="M104 227v56q61 24 122 0v-56Z" />
            <path stroke="#d1ebff" d="M118 237v46m35-42v49m38-50v46" />
            <ellipse cx="165" cy="227" rx="61" ry="12" fill="#e2effe" />
          </g>
        ))}
        <circle cx="240" cy="266" r="56" fill="url(#shell)" />
        <circle cx="240" cy="266" r="46" fill="#141932" />
        <path
          stroke="#58e4ec"
          strokeWidth="7"
          d="M218 262v8m11-17v26m11-36v46m11-31v16m11-13v10"
        />
      </svg>
      <h1>YouTube Mashup Studio</h1>
      <p role="status">
        {!started ? (
          <>
            <strong className="text-cyan-300">Tap to play!</strong> My paws are
            on mute. 🐾
          </>
        ) : (
          "Loading the studio…"
        )}
      </p>
    </main>
  );
}
