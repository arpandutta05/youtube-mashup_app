import { Mic, Square, AudioLines, FolderOpen } from "lucide-react";
import { useRef, useEffect, useState } from "react";
import { Btn } from "./Controls";
import { LocalSong } from "../lib/local";
function attach(a, el, render) {
  const local = (a.local = new LocalSong(a, el, render));
  return () => {
    local.dispose();
    a.local = null;
  };
}
export default function AutoBeat({ s }) {
  const a = s.audio,
    el = useRef(),
    picker = useRef();
  const [info, setInfo] = useState(""),
    [enabled, setEnabled] = useState(false);
  useEffect(() => attach(a, el.current, setInfo), [a]);
  const active = s.decks.some((d) => d.status === "Playing");
  const busy = a.listening || a.following;
  return (
    <section id="auto" className="autoBeat">
      <div className="row wrap">
        <h2>
          <AudioLines />
          Auto Beat
        </h2>
        <div className="grow" role="status">
          {a.message ||
            "YouTube only: play a deck through speakers to use the mic."}
          <small>
            Mic listens for up to 14 seconds. Only repeated accents trigger
            drums.
          </small>
        </div>
        <Btn
          className="primary"
          label={busy ? "Stop Auto Beat" : "Detect & play"}
          disabled={!busy && !active}
          icon={busy ? Square : Mic}
          onClick={() => (busy ? a.endAuto() : a.detect())}
        >
          {a.listening
            ? "Cancel"
            : a.following
              ? "Stop accompaniment"
              : "Detect & play"}
        </Btn>
      </div>
      <div className="row wrap localTrack">
        <input
          hidden
          ref={picker}
          type="file"
          accept="audio/*"
          onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              setEnabled(false);
              a.local.load(file);
            }
            e.target.value = "";
          }}
        />
        <Btn
          icon={FolderOpen}
          label="Open local song"
          onClick={() => picker.current.click()}
        >
          Local song
        </Btn>
        <audio
          controls
          controlsList="nodownload"
          ref={el}
          onPlay={() => {
            a.start();
            if (a.following || a.listening) a.endAuto();
            a.local.reset();
          }}
          onSeeking={() => a.local.reset()}
          onSeeked={() => a.local.reset()}
          onRateChange={() => a.local.reset()}
          onPause={() => a.local?.reset()}
        />
      </div>
      <div className="row wrap trackOptions">
        <label>
          <input
            type="checkbox"
            disabled={!a.local?.notes.length}
            checked={enabled}
            onChange={(e) => {
              const local = a.local;
              local.enable(e.target.checked);
              local.reset();
              setEnabled(local.enabled);
            }}
          />
          Match drums to file
        </label>
        <label>
          <input
            type="checkbox"
            checked={!!s.autoResume}
            onChange={(e) => s.update({ autoResume: e.target.checked })}
          />
          Resume visible YouTube deck on return
        </label>
      </div>
      <small role="status">
        {info ||
          "Open a local song for automatic bass analysis. No microphone or upload needed."}
      </small>
    </section>
  );
}
