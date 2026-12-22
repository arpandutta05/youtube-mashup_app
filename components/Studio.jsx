"use client";
import { useState, useEffect, useReducer, useRef } from "react";
import {
  AudioLines,
  Drum,
  Zap,
  Keyboard,
  Menu,
  Settings,
  CircleHelp,
  X,
  SlidersHorizontal,
  Github,
} from "lucide-react";
import AutoBeat from "../components/AutoBeat";
import { Mic, Grid3X3, SlidersVertical } from "lucide-react";
import { Studio } from "../lib/mixer";
import { drums, fx } from "../lib/sounds";
import { Deck, Mixer, Tempo, Btn } from "../components/Controls";
import {
  Drums,
  Effects,
  Sequencer,
  Processing,
  strike,
} from "../components/Instruments";
const base = {
  "Selected deck": "Space",
  "Deck A": "1",
  "Deck B": "2",
  "Deck C": "3",
  "Deck D": "4",
  Left: "ArrowLeft",
  Right: "ArrowRight",
  Louder: "ArrowUp",
  Quieter: "ArrowDown",
  "Play / pause all": "Shift+Space",
  "Stop all": "Escape",
};
drums.forEach((_, i) => (base["d" + i] = "ASDFGHJKLQWERTYUIOPZ"[i]));
fx.forEach(
  (_, i) =>
    (base["f" + i] = "Shift+" + "ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789"[i]),
);
function shortcut(e) {
  return (e.shiftKey ? "Shift+" : "") + e.code.replace(/^(Digit|Key)/, "");
}
function handle(s, e) {
  if (
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    document.querySelector("dialog[open]") ||
    e.target.closest("input,textarea,select,[contenteditable=true]") ||
    (e.code === "Space" && e.target.closest("button"))
  )
    return;
  const key = shortcut(e),
    action = Object.keys(s.keys).find((k) => s.keys[k] === key);
  if (!action) return;
  e.preventDefault();
  if (e.repeat) return;
  if (/^[df]\d/.test(action)) strike(s, action);
  else if (["Right", "Left"].includes(action)) {
    s.cancel();
    s.update({
      cross: Math.min(
        100,
        Math.max(0, s.cross + (action === "Right" ? 5 : -5)),
      ),
    });
  } else if (["Louder", "Quieter"].includes(action))
    s.update({
      master: Math.min(
        100,
        Math.max(0, s.master + (action === "Louder" ? 5 : -5)),
      ),
    });
  else if (action === "Stop all") s.all("stop");
  else if (action.includes("pause"))
    s.all(s.decks.some((d) => d.status === "Playing") ? "pause" : "play");
  else
    s.toggle(
      s.decks.find(
        (d) =>
          d.key ===
          (action === "Selected deck" ? s.selected : action.slice(-1)),
      ),
    );
  clearTimeout(s.feedback);
  s.update({ pressed: key });
  s.feedback = setTimeout(() => s.update({ pressed: "" }), 450);
}
function createStudio() {
  const s = new Studio();
  s.keys = { ...base };
  s.favs = [];
  s.used = {};
  s.save = () => {
    try {
      localStorage.setItem(
        "studio-v1",
        JSON.stringify({ keys: s.keys, favs: s.favs }),
      );
    } catch {}
    s.draw();
  };
  return s;
}
function Shortcuts({ s }) {
  const [message, set] = useState("");
  return (
    <>
      <p>Focus a key and press its replacement. Enter loads a focused URL.</p>
      <p role="alert">{message}</p>
      <button
        onClick={() => {
          s.preferences({ keys: { ...base } });
          set("");
        }}
      >
        Reset keys
      </button>
      {Object.entries(s.keys).map(([id, key]) => (
        <label className="row justify-between" key={id}>
          {/^d\d/.test(id)
            ? drums[id.slice(1)]
            : /^f\d/.test(id)
              ? fx[id.slice(1)]
              : id}
          <input
            readOnly
            value={key}
            onKeyDown={(e) => {
              if (
                !/^(Key.|Digit.|Space|Arrow\w+|Escape)$/.test(e.code) ||
                e.ctrlKey ||
                e.metaKey ||
                e.altKey
              )
                return;
              e.preventDefault();
              const next = shortcut(e);
              if (next !== key && Object.values(s.keys).includes(next))
                return set(next + " is already assigned.");
              set("");
              s.preferences({ keys: { ...s.keys, [id]: next } });
            }}
          />
        </label>
      ))}
    </>
  );
}
export default function Page() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef(null);
  useEffect(() => {
    if (!menuOpen) return;
    function dismiss(event) {
      if (!event.target.closest("nav")) setMenuOpen(false);
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setMenuOpen(false);
      menuToggle.current.focus();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape, true);
    };
  }, [menuOpen]);
  const [s] = useState(createStudio),
    [, draw] = useReducer((n) => n + 1, 0);
  const modal = useRef(),
    [title, setTitle] = useState("");
  function show(name) {
    setTitle(name);
    modal.current.showModal();
  }
  useEffect(() => {
    s.attach(draw);
    try {
      const prefs = JSON.parse(localStorage.getItem("studio-v1"));
      if (prefs) {
        s.restore({ ...base, ...prefs.keys }, prefs.favs);
      }
    } catch {}
    const nav = document.querySelector("nav");
    const links = Array.from(nav.querySelectorAll("a"));
    function highlight() {
      const top = nav.getBoundingClientRect().bottom + 28;
      const active =
        innerHeight + scrollY >= document.documentElement.scrollHeight - 2
          ? links.at(-1)
          : links
              .filter(
                (link) =>
                  document.querySelector(link.hash).getBoundingClientRect()
                    .top <= top,
              )
              .at(-1) || links[0];
      for (const link of links)
        if (link === active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    }
    highlight();
    window.addEventListener("scroll", highlight, { passive: true });
    const key = (e) => handle(s, e);
    const hide = () => {
      s.visibility(document.hidden);
    };
    const tick = setInterval(() => s.tick(), 180);
    document.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("scroll", highlight);
      clearInterval(tick);
      clearTimeout(s.feedback);
      document.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", hide);
      s.dispose();
    };
  }, [s]);
  return (
    <>
      <header>
        <nav className="row wrap">
          <div className="logo">
            <AudioLines size={27} />
          </div>
          <div>
            <h1>YouTube Mashup Studio</h1>
            <small>Mix. Beat. Create.</small>
          </div>
          <div className="grow" />
          <button
            ref={menuToggle}
            className="menuToggle"
            aria-expanded={menuOpen}
            aria-controls="studioMenu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
            {menuOpen ? "Close" : "Menu"}
          </button>
          <div
            id="studioMenu"
            onClick={(event) => {
              if (event.target.closest("a, button")) setMenuOpen(false);
            }}
          >
            <div className="row links">
              <a href="#studio">
                <SlidersHorizontal />
                Studio
              </a>
              <a href="#auto">
                <Mic />
                Auto Beat
              </a>
              <a href="#beats">
                <Grid3X3 />
                Sequencer
              </a>
              <a href="#drums">
                <Drum />
                Drum Kit
              </a>
              <a href="#fx">
                <Zap />
                Sound FX
              </a>
              <a href="#processing">
                <SlidersVertical />
                Audio
              </a>
            </div>
            <div className="row tools">
              <Btn
                icon={Keyboard}
                label="Keyboard Shortcuts"
                onClick={() => show("Keyboard Shortcuts")}
              />
              <Btn
                icon={Settings}
                label="Settings"
                onClick={() => show("Settings")}
              />
              <Btn
                icon={CircleHelp}
                label="Help"
                onClick={() => show("Help")}
              />
            </div>
          </div>
        </nav>
      </header>
      <main id="studio">
        <Tempo s={s} />
        <AutoBeat s={s} />
        {s.notice && (
          <div className="row wrap notice" role="status">
            {s.notice}
            {s.resumeDecks?.length > 0 && (
              <button className="primary" onClick={() => s.resumePrevious()}>
                Resume decks
              </button>
            )}
            <Btn
              icon={X}
              label="Dismiss"
              onClick={() => s.update({ notice: "" })}
            />
          </div>
        )}
        <div className="console">
          <Deck s={s} d={s.decks[0]} />
          <Mixer s={s} />
          <Deck s={s} d={s.decks[1]} />
        </div>
        {s.decks.length > 2 && (
          <div className="extras">
            {s.decks.slice(2).map((d) => (
              <Deck key={d.key} s={s} d={d} />
            ))}
          </div>
        )}
        <Sequencer a={s.audio} />
        <Drums s={s} />
        <Effects s={s} />
        <Processing a={s.audio} />
        <footer>
          Designed &amp; Developed by{" "}
          <a href="https://arpandutta.vercel.app">Arpan Dutta</a>{" "}
          <a aria-label="GitHub" href="https://github.com/arpandutta05">
            <Github size={16} />
          </a>
          <p>
            This is an independent application using the YouTube IFrame Player
            API. It is not affiliated with or endorsed by YouTube.
          </p>
        </footer>
      </main>
      {s.pressed && <output className="feedback">{s.pressed}</output>}
      <dialog ref={modal}>
        <div className="row justify-between">
          <h2>{title}</h2>
          <Btn icon={X} label="Close" onClick={() => modal.current.close()} />
        </div>
        {title === "Keyboard Shortcuts" ? (
          <Shortcuts s={s} />
        ) : title === "Settings" ? (
          <>
            <p>
              Deck timing and switching are in Master Mixer. Local audio
              settings are below the pads.
            </p>
            <button onClick={() => s.reset()}>Reset mixer</button>
            <button
              onClick={() => {
                modal.current.close();
                document.getElementById("processing").scrollIntoView();
              }}
            >
              Open audio settings
            </button>
            <button
              onClick={() => {
                s.preferences({ favs: [], used: {} });
              }}
            >
              Clear favourite and frequent FX
            </button>
          </>
        ) : (
          <>
            <p>
              Paste a public YouTube link, press Load and wait for Cued. Press
              Play directly on each deck for manual blending. Check Solo, mute,
              volume, fade and crossfader if silent.
            </p>
            <p>
              Auto Switch follows a manual pause. Sequential follows the end.
              Auto Crossfade fades through silence near the end. Remix modes
              rotate the checked decks. Keep incoming players visible. Leaving
              the tab pauses YouTube decks and releases the microphone. Local
              beats continue where your device allows.
            </p>
            <p>
              Enter a measured deck BPM and set Cue on a downbeat. Sync chooses
              the nearest supported speed and seeks on the next beat. Buffering
              and speed limits can introduce gaps or drift.
            </p>
            <p>
              Master volume controls YouTube decks. Drum and FX levels are
              independent. Hold an effect to repeat it.
            </p>
          </>
        )}
      </dialog>
    </>
  );
}
