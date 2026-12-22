import { useState, useEffect, useReducer, useRef } from "react";
import {
  Grid3X3,
  Drum,
  Zap,
  SlidersHorizontal,
  Play,
  Pause,
  Star,
  RotateCcw,
  Shuffle,
  Trash2,
  Square,
} from "lucide-react";
import { drums, fx, kits } from "../lib/sounds";
import { tracks, patterns, processing, drumDefaults } from "../lib/audio";
import { Range, Btn, Select } from "./Controls";
function params(a, values) {
  Object.assign(a.settings, values);
  a.apply();
  a.refresh();
}
function Knob({ a, name, min = 0, max = 100, step = 1 }) {
  return (
    <label className="knob">
      {name}
      <output>{a.settings[name]}</output>
      <Range
        label={name}
        value={a.settings[name]}
        min={min}
        max={max}
        step={step}
        onChange={(v) => params(a, { [name]: v })}
      />
    </label>
  );
}
export function Sequencer({ a }) {
  const [, redraw] = useReducer((n) => n + 1, 0);
  useEffect(() => a.subscribe("onStep", redraw), [a]);
  return (
    <section className="panel" id="beats">
      <div className="row wrap">
        <h2>
          <Grid3X3 />
          Beat Sequencer
        </h2>
        <small>{a.bpm} BPM</small>
        <span className="grow" />
        <Select
          label="Beat pattern"
          list={Object.keys(patterns)}
          value={a.name}
          onChange={(v) => {
            a.pattern(v);
            a.refresh();
          }}
        />
        <Select
          label="Steps"
          list={[8, 16, 32].map((n) => n + " steps")}
          value={a.size + " steps"}
          onChange={(v) => {
            a.change({ size: parseInt(v), step: a.step % parseInt(v) });
          }}
        />
        <label>
          Swing{" "}
          <Range
            label="Swing"
            value={a.swing}
            max={65}
            onChange={(v) => {
              a.change({ swing: v });
            }}
          />
          {a.swing}%
        </label>
        <Btn
          icon={Shuffle}
          label="Randomize"
          onClick={() => {
            a.change({
              grid: a.grid.map((row) => row.map(() => Math.random() < 0.24)),
            });
          }}
        />
        <Btn
          icon={Trash2}
          label="Clear pattern"
          onClick={() => {
            a.grid.forEach((row) => row.fill(false));
            a.refresh();
          }}
        />
        <Btn
          icon={a.running ? Pause : Play}
          label="Pattern transport"
          className="primary"
          onClick={() => {
            a.start();
            if (a.listening || a.following) a.endAuto();
            else a.change({ running: !a.running });
          }}
        >
          {a.running ? "Pause" : "Play"} pattern
        </Btn>
      </div>
      <div className="overflow-x-auto">
        <div
          className="sequence"
          style={{
            gridTemplateColumns:
              "155px repeat(" + a.size + ",minmax(36px,1fr))",
          }}
        >
          <small>TRACK / LEVEL</small>
          {a.grid[0].slice(0, a.size).map((_, i) => (
            <small className={i === a.current ? "on" : ""} key={i}>
              {i + 1}
            </small>
          ))}
          {tracks.map((name, j) => (
            <div key={name} className="contents">
              <div className="row">
                <Btn
                  active={a.mutes[j]}
                  label={"Mute " + name}
                  onClick={() => {
                    a.assign("mutes", j, !a.mutes[j]);
                  }}
                >
                  {name}
                </Btn>
                <Range
                  label={name + " level"}
                  value={a.vol[j]}
                  onChange={(v) => {
                    a.assign("vol", j, v);
                  }}
                />
              </div>
              {a.grid[j].slice(0, a.size).map((on, i) => (
                <button
                  key={i}
                  data-color={j % 5}
                  aria-label={name + " " + (i + 1)}
                  aria-pressed={on}
                  className={
                    "step " +
                    (on ? "hit " : "") +
                    (i === a.current ? "now " : "") +
                    (i % 8 > 3 ? "group2" : "")
                  }
                  onClick={() => {
                    a.toggle(j, i);
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export function strike(s, id) {
  const effect = id.startsWith("f"),
    index = +id.slice(1);
  s.audio.hit(index, effect);
  if (effect) {
    s.used[index] = (s.used[index] || 0) + 1;
    s.draw();
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    document
      .querySelectorAll('[data-pad="' + id + '"]')
      .forEach((el) =>
        el.animate(
          [{ filter: "brightness(2.6)" }, { filter: "brightness(1)" }],
          180,
        ),
      );
}
function Pad({ s, i, effect = false }) {
  const a = s.audio,
    id = (effect ? "f" : "d") + i;
  const repeated = useRef(false);
  const name = (effect ? fx : drums)[i];
  return (
    <div
      className="pad"
      data-color={effect ? Math.floor(i / 8) : Math.floor(i / 4)}
    >
      <button
        data-pad={id}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          // Let the browser cancel touch gestures that turn into scrolling.
          if (e.pointerType !== "touch") strike(s, id);
          if (effect) {
            repeated.current = false;
            a.holdFX(() => {
              repeated.current = true;
              strike(s, id);
            });
          }
        }}
        onPointerUp={(e) => {
          if (e.pointerType === "touch" && !repeated.current) strike(s, id);
        }}
        onLostPointerCapture={() => {
          if (effect) clearInterval(a.hold);
        }}
        onClick={(e) => {
          if (e.detail === 0) strike(s, id);
        }}
      >
        <kbd>{s.keys[id]}</kbd>
        {name}
      </button>
      {effect ? (
        <Btn
          label={"Favourite " + name}
          icon={Star}
          active={s.favs.includes(i)}
          onClick={() => {
            s.preferences({
              favs: s.favs.includes(i)
                ? s.favs.filter((x) => x !== i)
                : [...s.favs, i],
            });
          }}
        />
      ) : (
        <Range
          label={name + " gain"}
          value={a.pads[i]}
          onChange={(v) => {
            a.assign("pads", i, v);
          }}
        />
      )}
    </div>
  );
}
export function Drums({ s }) {
  const a = s.audio;
  const [open, set] = useState(true);
  return (
    <section className="panel" id="drums">
      <div className="row wrap">
        <h2>
          <Drum />
          Drum Kit
        </h2>
        <Select
          label="Drum kit"
          list={Object.keys(kits)}
          value={a.settings.Kit}
          onChange={(Kit) => params(a, { Kit })}
        />
        <span className="grow" />
        <Knob a={a} name="Drums" />
        <Knob a={a} name="Boost" max={12} />
        <Knob a={a} name="Punch" max={12} />
        <Btn
          active={a.settings.muted}
          label="Mute drums"
          onClick={() => params(a, { muted: !a.settings.muted })}
        >
          Mute
        </Btn>
        <Btn
          icon={RotateCcw}
          label="Reset drums"
          onClick={() => {
            a.pads.fill(100);
            params(a, drumDefaults);
          }}
        />
        <button onClick={() => set(!open)}>
          {open ? "Collapse" : "Expand"}
        </button>
      </div>
      {open && (
        <div className="pads">
          {drums.map((name, i) => (
            <Pad key={name} s={s} i={i} />
          ))}
        </div>
      )}
    </section>
  );
}
export function Effects({ s }) {
  const a = s.audio;
  const recent = Object.keys(s.used)
    .sort((x, y) => s.used[y] - s.used[x])
    .slice(0, 5)
    .map(Number);
  return (
    <section className="panel" id="fx">
      <div className="row wrap">
        <h2>
          <Zap />
          Sound FX
        </h2>
        <small>Hold to repeat</small>
        <span className="grow" />
        <Knob a={a} name="FX" />
        <Knob a={a} name="Pitch" min={-12} max={12} />
        <Knob a={a} name="Duration" min={0.25} max={3} step={0.25} />
        <Btn icon={Square} label="Stop all effects" onClick={() => a.stopFX()}>
          Stop FX
        </Btn>
      </div>
      {[
        ["Favourites", s.favs],
        ["Most played", recent],
        ["Whistles", fx.slice(0, 15).map((_, i) => i)],
        ["DJ effects", fx.slice(15).map((_, i) => i + 15)],
      ].map(
        ([title, items]) =>
          items.length > 0 && (
            <div key={title}>
              <h3>{title}</h3>
              <div className="pads fx">
                {items.map((i) => (
                  <Pad key={i} s={s} effect i={i} />
                ))}
              </div>
            </div>
          ),
      )}
    </section>
  );
}
export function Processing({ a }) {
  return (
    <section className="panel" id="processing">
      <div className="row wrap">
        <h2>
          <SlidersHorizontal />
          Local audio
        </h2>
        <small>
          Drums, sequencer & FX only • Delay in ms, filters in Hz, EQ in dB
        </small>
        <button onClick={() => params(a, processing)}>Reset effects</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-5">
        {Object.keys(processing).map((k, i) => (
          <Knob
            key={k}
            name={k}
            a={a}
            min={[10, 0, 0, -12, -12, 100, 20, 0, 0, -100, 0][i]}
            max={[1000, 85, 100, 12, 12, 20000, 6000, 100, 40, 100, 100][i]}
          />
        ))}
      </div>
    </section>
  );
}
