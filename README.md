# YouTube Mashup Studio

**Mix. Beat. Create.** A real-time Next.js and React instrument for visible YouTube embeds and locally synthesized sounds. JavaScript, Tailwind CSS, Lucide React and the Web Audio API. No account, database, audio capture, downloads or exports.

## Run locally

Use Node.js 24 LTS and npm. Install from the committed lockfile and open http://localhost:3000.

```sh
npm ci
npm run dev
```

Use HTTPS outside localhost for clipboard access. No API key is needed for the IFrame Player API. The development and production scripts use Next.js with Webpack.

## Mix

1. Paste a public YouTube link and press **Load** or Enter. Watch, mobile, short, Shorts, live and embed links are supported. Wait for **Cued**. The embedded player supplies the preview.
2. Press **Play** on a deck. Use **Add Deck** for more players. Extra decks can follow A, B or neither. Remove the video first to remove an extra deck. Replace loads a new link in the same slot.
3. Use the master volume, individual levels, solo, mute and crossfader. At center both sides have equal power (about 71% gain each). An 80% deck at full master therefore requests 57% from YouTube. Free decks ignore the crossfader. Reset Mixer restores the default levels.
4. **Auto fade** moves the physical fader toward the opposite endpoint. Start both decks manually to blend. **Hard cut** jumps to the endpoint. Fade in/out affects the selected deck. Transition time accepts seconds or master beats.
5. **Auto Switch** advances on a manual pause. **Sequential** advances on end. **Auto Crossfade** fades through silence near the end. Alternating and Random Remix rotate among available Auto-checked decks at the chosen interval. Keep incoming players in view. Pause All and Stop All cancel transitions. Stop All also stops local voices and the pattern.
6. Tap or enter master BPM (60–200). Enter the measured source BPM, set Cue on a downbeat and press Sync. It selects the closest supported rate and requests a cue-relative seek on the next beat. The Start menu offers immediate, next-beat, next-bar or four-count starts.

## Perform

- The eight-track sequencer shares the master clock. Choose one of eleven patterns, change length, swing, levels and mute tracks by name. Click steps to edit. Timing uses AudioContext time with a short look-ahead.
- Twenty drum pads support overlapping hits, eight kits, per-pad levels, bass punch and up to +12 dB gain. Start with modest device volume.
- Tap any of 15 whistles or 20 other effects. Hold to repeat. Stars save favourites. Frequent sounds are counted per session.
- Local audio processing includes filtering, EQ, distortion, compression, panning, delay with echo feedback, convolution reverb and wet/dry mix. The limiter and soft ceiling protect the local bus. YouTube volume is separate.
- Only shortcut preferences and favourites persist in local storage.

## Keyboard

| Keys | Action |
| --- | --- |
| Space, 1–4 | Toggle selected deck, or A–D |
| Shift+Space, Escape | Play/pause all, stop all |
| Left/right, up/down | Crossfader, master volume |
| A S D F G H J K L | Kick, snare, closed/open hats, clap, crash, ride, low/high toms |
| Q W E R T Y U I O P Z | 808, electronic snare, rim, cowbell, shaker, tambourine, tabla, dhol, dholak, conga, sub bass |
| Shift+A–Z, Shift+1–9 | Effects in display order |

Use the keyboard icon to reassign keys. Focused fields retain normal editing controls. Space on a focused button activates it.

## Compatibility and troubleshooting

Target current Chrome, Edge, Firefox, Safari, iOS Safari and Android Chrome. Browser support for software volume, autoplay, clipboard and speed varies. Test on the intended device before performing.

- If playback is blocked, press **Enable Audio** or use YouTube's own play button. Check device output, site mute, deck mute, solo, master volume and fader position. Reset Mixer clears fades. For local sound, tap a pad to resume the audio context.
- Restricted, private, age-gated, deleted and embedding-disabled videos may fail. Try a different public video. Use a normal HTTP(S) origin with a referring origin. Check blockers if YouTube fails to connect or reports error 153.
- YouTube controls buffering, advertisements, seek precision and supported rates. BPM is supplied manually. Sync and timing are approximate. Gapless transitions are not guaranteed.
- [YouTube player requirements](https://developers.google.com/youtube/terms/required-minimum-functionality) restrict simultaneous autoplay and require more than half of an automatically started player to be visible. Automatic handoffs pause the outgoing player first. Manual Play All is a user gesture and may be blocked. Hiding the tab pauses YouTube decks and ends microphone detection. Local patterns and the metronome continue while the browser allows background audio. Use Resume decks on return. Screen lock and power saving can suspend audio.
- The [IFrame API](https://developers.google.com/youtube/iframe_api_reference) provides no raw samples. No YouTube audio enters Web Audio. See the [developer policies](https://developers.google.com/youtube/terms/developer-policies).

## Verify and deploy

```sh
npm run lint
npm test
npm run build
node tests/voices.js
node tests/browser.js
npm start
```

The offline voice check uses Chrome to compare synthesized signals in memory. The optional live browser check needs installed Google Chrome, network access and a completed build. It launches a temporary loopback server, measures local Web Audio output and logs live embed outcomes, which depend on region and browser settings. Inspect logged states for blocked playback. Headless checks cannot verify speaker output.

For Vercel, import the repository root or use the existing project. Select Next.js, Node.js 24, npm install or npm ci, and npm run build. Keep the default output directory. No secrets or backend services are required. Check a preview deployment with real devices before promoting it. Vercel Analytics is mounted on Vercel.

## Credits and audio licensing

All local voices and impulse responses are synthesized by this project at runtime. No third-party sample packs are bundled. Indian percussion, crowd sounds and vocal hits are synthesized approximations. YouTube content remains with its respective owners.

Designed & Developed by [Arpan Dutta](https://arpandutta.vercel.app) · [GitHub](https://github.com/arpandutta05)

This is an independent application using the YouTube IFrame Player API. It is not affiliated with or endorsed by YouTube.

## Auto Beat

Open Auto Beat in the sticky navigation bar. Start a YouTube deck through speakers and press Detect & play. Grant microphone access when prompted. The studio detects rhythmic accents locally for up to 14 seconds and releases the mic before starting a quiet accompaniment built from repeated low and high accents. Weak or inconsistent results leave the drums off. No microphone audio is recorded, monitored or uploaded. Stop accompaniment ends the pattern.

Steady percussion works best. Headphones prevent the microphone from hearing the song. Sync is an estimate at a fixed tempo, so tempo changes and device latency can cause drift. Stop and scan again if it drifts. YouTube audio remains inside its player. A hidden deck pauses along with its accompaniment. Enable Resume visible YouTube deck on return to request playback when one previously active player becomes visible again.

For background listening, select Local song, open a device audio file, and press Play. Match drums to file uses locally decoded audio to identify stable passages and follow measured attacks. Files stay in browser memory and are never uploaded. OS power management can suspend background playback.
