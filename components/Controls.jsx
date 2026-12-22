import { useState, useEffect, useRef, useReducer } from "react";
import {
  Clipboard,
  Play,
  Pause,
  Square,
  RotateCcw,
  Repeat,
  Volume2,
  VolumeX,
  Trash2,
  Headphones,
  SlidersHorizontal,
  SkipForward,
  Plus,
  Minus,
  Timer,
  Radio,
  AudioLines,
  RefreshCw,
  Link2,
} from "lucide-react";
import { modes } from "../lib/mixer";
export function Btn({
  icon: Icon,
  label,
  active,
  children,
  className = "",
  ...props
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={className + (active ? " active" : "")}
      {...props}
    >
      {Icon && <Icon size={16} aria-hidden />}
      {children}
    </button>
  );
}
export function Range({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  ...props
}) {
  return (
    <input
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ "--fill": (100 * (value - min)) / (max - min) + "%" }}
      onChange={(e) => onChange(+e.target.value)}
      {...props}
    />
  );
}
export function Select({ label, value, list, onChange }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {list.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
export function NumberBox({ label, value, onChange, min = 1, max = 999 }) {
  return (
    <input
      type="number"
      aria-label={label}
      key={value}
      min={min}
      max={max}
      defaultValue={value}
      placeholder="—"
      onKeyDown={(e) => {
        if (e.key === "Enter") e.target.blur();
      }}
      onBlur={(e) => {
        const v = Math.min(max, Math.max(min, Math.round(+e.target.value)));
        e.target.value = v;
        onChange(v);
      }}
    />
  );
}
const stamp = (n) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
function Timeline({ d }) {
  const [pos, set] = useState([0, 0]);
  useEffect(() => {
    if (!d.ready) return;
    const id = setInterval(() => {
      if (d.ready)
        set([d.player.getCurrentTime() || 0, d.player.getDuration() || 0]);
    }, 350);
    return () => clearInterval(id);
  }, [d, d.ready]);
  return (
    <div className="row time">
      <span>{stamp(pos[0])}</span>
      <Range
        label={"Seek " + d.key}
        disabled={!pos[1]}
        value={pos[0]}
        max={pos[1] || 1}
        step={0.1}
        onChange={(v) => {
          set([v, pos[1]]);
          d.player.seekTo(v, true);
        }}
      />
      <span>{stamp(pos[1])}</span>
    </div>
  );
}
const colors = [
  "#20e2ff",
  "#b786ff",
  "#ffa676",
  "#61ebac",
  "#ff75b2",
  "#f1da65",
];
export function Deck({ s, d }) {
  const host = useRef(),
    input = useRef();
  const playing = d.status === "Playing",
    edit = (values) => s.edit(d, values);
  const load = () => s.load(d, input.current.value, host.current);
  return (
    <section
      className="panel deck"
      style={{ "--accent": colors[(d.key.charCodeAt(0) - 65) % 6] }}
      onPointerDown={() => s.update({ selected: d.key })}
    >
      <div className="row">
        <h2>
          <b className="badge">{d.key}</b> Deck {d.key}
        </h2>
        <span aria-live="polite" className={"status " + (playing ? "on" : "")}>
          {d.status}
        </span>
        <div className="grow" />
        <Btn
          icon={Headphones}
          active={s.solo === d.key}
          label="Solo deck"
          onClick={() => s.update({ solo: s.solo === d.key ? null : d.key })}
        >
          Solo
        </Btn>
        {(d.id || d.key >= "C") && (
          <Btn
            icon={Trash2}
            label={d.id ? "Remove video" : "Remove deck"}
            disabled={!d.id && d.key < "C"}
            onClick={() => {
              s.clear(d, !d.id);
              input.current.value = "";
            }}
          />
        )}
      </div>
      <form
        className="row url"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <div className="row field">
          <Link2 size={16} />
          <input
            aria-label={"YouTube URL " + d.key}
            ref={input}
            placeholder="Paste YouTube link"
          />
          <Btn
            icon={Clipboard}
            label="Paste from clipboard"
            onClick={async () => {
              try {
                input.current.value = await navigator.clipboard.readText();
              } catch {
                edit({
                  error: "Clipboard unavailable. Paste into the link field.",
                });
              }
            }}
          />
        </div>
        <button
          aria-label={d.id ? "Replace video" : "Load Video"}
          className="primary"
        >
          {d.id ? "Replace" : "Load"}
        </button>
      </form>
      <div
        className="screen"
        hidden={!d.id || d.status === "Error"}
        ref={host}
      />
      {(!d.id || d.status === "Error") && (
        <div className="screen empty">
          <div className="record">
            <AudioLines size={32} />
          </div>
          <strong>No video loaded</strong>
          <small>Load a YouTube link to begin</small>
        </div>
      )}
      {d.title && (
        <h3 className="truncate" title={d.title}>
          {d.title}
        </h3>
      )}
      {d.error && <p role="alert">{d.error}</p>}
      {d.status === "Blocked" && (
        <button className="primary" onClick={() => s.play(d)}>
          Enable Audio
        </button>
      )}
      <Timeline key={d.id || "empty"} d={d} />
      <fieldset disabled={!d.ready} className="row transport">
        <Btn
          icon={RotateCcw}
          label="Restart"
          onClick={() => s.play(d, false, 0)}
        />
        <Btn
          icon={playing ? Pause : Play}
          label={(playing ? "Pause " : "Play ") + d.key}
          className="primary grow"
          onClick={() => s.toggle(d)}
        >
          {playing ? "Pause" : "Play"}
        </Btn>
        <Btn
          icon={Square}
          label="Stop"
          onClick={() => {
            s.cancel();
            s.pause(d, true);
          }}
        />
        <Btn
          icon={Repeat}
          label="Loop"
          active={d.loop}
          onClick={() => edit({ loop: !d.loop })}
        />
        <Btn
          label="Set cue"
          onClick={() => edit({ cue: d.player.getCurrentTime() })}
        >
          Cue
        </Btn>
        <Btn
          icon={SkipForward}
          label={"Jump to cue " + stamp(d.cue)}
          onClick={() => d.player.seekTo(d.cue, true)}
        />
      </fieldset>
      <div className="row">
        <Btn
          icon={d.mute ? VolumeX : Volume2}
          label="Mute deck"
          active={d.mute}
          onClick={() => edit({ mute: !d.mute })}
        />
        <Range
          label={"Volume " + d.key}
          value={d.volume}
          onChange={(volume) => edit({ volume })}
        />
        <output>{d.volume}%</output>
        <Select
          label="Playback speed"
          value={d.rate + "×"}
          list={d.rates.length ? d.rates.map((x) => x + "×") : ["Speed"]}
          onChange={(v) => d.player?.setPlaybackRate(parseFloat(v))}
        />
      </div>
      <div className="row wrap">
        <label>
          BPM{" "}
          <NumberBox
            label={"Deck BPM " + d.key}
            value={d.bpm}
            max={400}
            onChange={(bpm) => edit({ bpm })}
          />
        </label>
        <Btn
          icon={RefreshCw}
          label="Beat Sync"
          disabled={!d.ready || !d.bpm}
          onClick={() => s.sync(d)}
        >
          Sync
        </Btn>
        <span className="grow" />
        <label>
          <input
            type="checkbox"
            checked={d.included}
            onChange={() => edit({ included: !d.included })}
          />{" "}
          Auto
        </label>
        {d.key >= "C" && (
          <Select
            label="Crossfader side"
            list={["Free", "A", "B"]}
            value={d.side}
            onChange={(side) => edit({ side })}
          />
        )}
      </div>
    </section>
  );
}
export function Global({ s }) {
  return (
    <div className="row global">
      <Btn
        icon={Play}
        className="primary"
        label="Play All"
        onClick={() => s.all("play")}
      >
        Play All
      </Btn>
      <Btn icon={Pause} label="Pause All" onClick={() => s.all("pause")}>
        Pause All
      </Btn>
      <Btn icon={Square} label="Stop All" onClick={() => s.all("stop")}>
        Stop All
      </Btn>
    </div>
  );
}
function Duration({ s, interval = false }) {
  const field = interval ? "interval" : "seconds",
    options = interval ? [4, 8, 15, 30, 60] : [0, 1, 2, 3, 5, 10];
  const [custom, set] = useState(false);
  const view = custom || !options.includes(s[field]);
  return (
    <div className="row wrap">
      <Select
        label={interval ? "Remix interval" : "Transition duration"}
        list={[...options.map((x) => (x ? x + " s" : "Instant")), "Custom"]}
        value={view ? "Custom" : s[field] ? s[field] + " s" : "Instant"}
        onChange={(v) => {
          set(v === "Custom");
          if (v !== "Custom") s.update({ [field]: parseInt(v) || 0 });
        }}
      />
      {view && (
        <NumberBox
          label="Custom seconds"
          value={s[field]}
          max={300}
          onChange={(v) => s.update({ [field]: v })}
        />
      )}
    </div>
  );
}
export function Mixer({ s }) {
  const d = s.decks.find((x) => x.key === s.selected);
  return (
    <section className="panel mixer">
      <div className="row">
        <h2>
          <SlidersHorizontal size={19} /> Master Mixer
        </h2>
        <span className="grow" />
        <Btn icon={RotateCcw} label="Reset Mixer" onClick={() => s.reset()} />
      </div>
      <div className="row">
        <strong>Master volume</strong>
        <span className="grow" />
        <output>{s.master}%</output>
      </div>
      <div className="row">
        <Btn
          icon={s.mute ? VolumeX : Volume2}
          label="Mute All decks"
          active={s.mute}
          onClick={() => s.update({ mute: !s.mute })}
        />
        <Range
          label="Master volume"
          value={s.master}
          onChange={(master) => s.update({ master })}
        />
      </div>
      <div className="fader">
        <div className="row justify-between">
          <b>A</b>
          <strong>Crossfader</strong>
          <b>B</b>
        </div>
        <Range
          label="Crossfader"
          value={s.cross}
          onChange={(cross) => {
            s.cancel();
            s.update({ cross });
          }}
        />
        <div className="row">
          <button onClick={() => s.slide(s.cross >= 50 ? 0 : 100)}>
            Auto fade
          </button>
          <Btn
            icon={RotateCcw}
            label="Center crossfader"
            onClick={() => {
              s.cancel();
              s.update({ cross: 50 });
            }}
          />
          <button
            onClick={() => {
              s.cancel();
              s.update({ cross: s.cross >= 50 ? 0 : 100 });
            }}
          >
            Hard cut
          </button>
        </div>
      </div>
      <div className="row wrap justify-between">
        <strong>Playback</strong>
        <Select
          label="Playback mode"
          list={modes}
          value={s.mode}
          onChange={(mode) => s.modeChange(mode)}
        />
      </div>
      <div className="row wrap justify-between">
        Transition{" "}
        <Select
          label="Transition timing"
          list={[
            "Seconds",
            "1 beat",
            "2 beats",
            "4 beats",
            "8 beats",
            "16 beats",
          ]}
          value={
            s.beats ? s.beats + (s.beats === 1 ? " beat" : " beats") : "Seconds"
          }
          onChange={(v) => s.update({ beats: parseInt(v) || 0 })}
        />
        {!s.beats && <Duration s={s} />}
      </div>
      {s.mode.includes("Remix") && (
        <div className="row justify-between">
          Interval
          <Duration s={s} interval />
        </div>
      )}
      <div className="row">
        <Select
          label="Selected deck"
          list={s.decks.map((x) => "Deck " + x.key)}
          value={"Deck " + s.selected}
          onChange={(v) => s.update({ selected: v.slice(-1) })}
        />
        <button className="grow" onClick={() => s.fade(d, true)}>
          Fade in
        </button>
        <button className="grow" onClick={() => s.fade(d, false)}>
          Fade out
        </button>
      </div>
      <Global s={s} />
    </section>
  );
}
export function Tempo({ s }) {
  const taps = useRef([]),
    a = s.audio;
  const [, redraw] = useReducer((n) => n + 1, 0);
  useEffect(() => a.subscribe("onBeat", redraw), [a]);
  function change(n) {
    a.change({ bpm: Math.max(60, Math.min(200, n)) });
  }
  function tap() {
    const t = performance.now();
    taps.current = taps.current.filter((x) => t - x < 4000).slice(-6);
    taps.current.push(t);
    if (taps.current.length > 1)
      change(
        Math.round((60000 * (taps.current.length - 1)) / (t - taps.current[0])),
      );
  }
  return (
    <div className="row wrap tempo">
      <Timer size={18} />
      <strong>Master BPM</strong>
      <Btn icon={Minus} label="Slower" onClick={() => change(a.bpm - 1)} />
      <NumberBox
        label="Master BPM"
        min={60}
        max={200}
        value={a.bpm}
        onChange={change}
      />
      <Btn icon={Plus} label="Faster" onClick={() => change(a.bpm + 1)} />
      <button onClick={tap}>Tap tempo</button>
      <div className="row">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className={a.beat === i ? "lit" : ""} />
        ))}
      </div>
      <Btn
        icon={Radio}
        label="Metronome"
        active={a.metro}
        onClick={() => {
          a.start();
          a.change({ metro: !a.metro });
        }}
      >
        Metronome
      </Btn>
      <span className="grow" />
      <label>
        Start{" "}
        <Select
          label="Deck trigger"
          list={["Now", "Next beat", "Next bar", "Count 4"]}
          value={s.trigger}
          onChange={(trigger) => s.update({ trigger })}
        />
      </label>
      <Btn icon={Plus} label="Add Deck" onClick={() => s.add()}>
        Add Deck
      </Btn>
    </div>
  );
}
