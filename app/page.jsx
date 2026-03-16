'use client';

import { useEffect } from 'react';
import './mashup.css';

// Note: Metadata should be in layout.tsx for client components, but including here for reference
// export const metadata = {
//   title: 'YouTube Mashup Remix | Create DJ Mixes',
//   description: 'Create amazing YouTube video mashups with mixing controls, virtual drum kit, and DJ-style effects.',
// };

export default function MashupPage() {
  // Set document title on client side
  useEffect(() => {
    document.title = 'YouTube Mashup Remix | Create DJ Mixes';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Create amazing YouTube video mashups with mixing controls, virtual drum kit, and DJ-style effects.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Create amazing YouTube video mashups with mixing controls, virtual drum kit, and DJ-style effects.';
      document.head.appendChild(meta);
    }
  }, []);
  useEffect(() => {
    // Load the mashup script dynamically
    const script = document.createElement('script');
    script.src = '/mashup.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      // Cleanup if needed
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  return (
    <>
      
      <div className="mashup-container">
        {/* Header */}
        <header className="mashup-header">
          <div className="header-content">
            <h1 className="mashup-title">
              <span className="title-icon">🎛️</span>
              YouTube Mashup DJ
            </h1>
            <p className="header-subtitle">Mix, remix, and create unique mashups from YouTube videos</p>
          </div>
        </header>

        <main className="mashup-main">
          {/* Video Input Section */}
          <section className="input-section">
            <div className="section-header">
              <h2>Add Videos</h2>
              <p>Add 2+ YouTube videos to start mixing</p>
            </div>
            <div className="input-group">
              <input 
                type="text" 
                id="videoUrlInput" 
                placeholder="Paste YouTube video URL (e.g., https://www.youtube.com/watch?v=...)" 
                className="video-input"
                defaultValue=""
              />
              <button id="addVideoBtn" className="add-video-btn">
                <span>+</span> Add Video
              </button>
            </div>
            <p className="input-hint">Supports YouTube.com, youtu.be, and Shorts URLs</p>
          </section>

          {/* Videos Display */}
          <section className="videos-section">
            <div className="section-header">
              <h2>Your Videos</h2>
              <span id="videoCount" className="video-count">0 videos</span>
            </div>
            <div id="videosList" className="videos-list">
              <div className="empty-state">
                <p>No videos added yet. Start by adding a YouTube video above!</p>
              </div>
            </div>
          </section>

          {/* Mixing Console */}
          <section className="mixing-console">
            <div className="section-header">
              <h2>Mixing Console</h2>
              <span className="control-indicator">Live Controls</span>
            </div>

            {/* Playback Controls */}
            <div className="playback-controls">
              <button id="playBtn" className="control-btn play-btn" title="Play">
                <span className="btn-icon">▶️</span>
                <span className="btn-label">Play</span>
              </button>
              <button id="pauseBtn" className="control-btn pause-btn" disabled title="Pause">
                <span className="btn-icon">⏸️</span>
                <span className="btn-label">Pause</span>
              </button>
              <button id="stopBtn" className="control-btn stop-btn" title="Stop">
                <span className="btn-icon">⏹️</span>
                <span className="btn-label">Stop</span>
              </button>
            </div>

            {/* Master Volume */}
            <div className="control-group">
              <label className="control-label">
                <span className="label-text">Master Volume</span>
                <span id="masterVolumeValue" className="value-display">80%</span>
              </label>
              <div className="slider-wrapper">
                <input 
                  type="range" 
                  id="masterVolumeSlider" 
                  min="0" 
                  max="100" 
                  defaultValue="80" 
                  className="slider"
                />
              </div>
            </div>

            {/* Crossfade Control */}
            <div className="control-group">
              <label className="control-label">
                <span className="label-text">Crossfade (Video 1 ↔ Video 2)</span>
                <span id="crossfadeValue" className="value-display">50%</span>
              </label>
              <div className="slider-wrapper">
                <input 
                  type="range" 
                  id="crossfadeSlider" 
                  min="0" 
                  max="100" 
                  defaultValue="50" 
                  className="slider crossfade-slider"
                />
              </div>
              <div className="crossfade-labels">
                <span>Video 1</span>
                <span>50/50</span>
                <span>Video 2</span>
              </div>
            </div>

            {/* Effects Panel */}
            <div className="effects-panel">
              <div className="effects-header">
                <h3>Effects</h3>
                <label className="toggle-switch">
                  <input type="checkbox" id="effectsToggle" />
                  <span className="slider-toggle"></span>
                </label>
              </div>

              <div id="effectsControls" className="effects-controls">
                {/* Delay Time */}
                <div className="control-group">
                  <label className="control-label">
                    <span className="label-text">Delay Time</span>
                    <span id="delayTimeValue" className="value-display">200ms</span>
                  </label>
                  <div className="slider-wrapper">
                    <input 
                      type="range" 
                      id="delayTimeSlider" 
                      min="50" 
                      max="500" 
                      defaultValue="200" 
                      step="10" 
                      className="slider"
                    />
                  </div>
                </div>

                {/* Delay Feedback */}
                <div className="control-group">
                  <label className="control-label">
                    <span className="label-text">Delay Feedback</span>
                    <span id="delayFeedbackValue" className="value-display">0.40</span>
                  </label>
                  <div className="slider-wrapper">
                    <input 
                      type="range" 
                      id="delayFeedbackSlider" 
                      min="0" 
                      max="0.8" 
                      defaultValue="0.4" 
                      step="0.05" 
                      className="slider"
                    />
                  </div>
                </div>

                {/* Delay Mix */}
                <div className="control-group">
                  <label className="control-label">
                    <span className="label-text">Delay Mix (Wet)</span>
                    <span id="delayMixValue" className="value-display">30%</span>
                  </label>
                  <div className="slider-wrapper">
                    <input 
                      type="range" 
                      id="delayMixSlider" 
                      min="0" 
                      max="100" 
                      defaultValue="30" 
                      className="slider"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Virtual Drum Kit */}
          <section className="drum-kit-section">
            <div className="section-header">
              <h2>Virtual Drum Kit</h2>
              <span className="hint">Click pads or press keyboard keys</span>
            </div>

            <div id="drumKit" className="drum-kit">
              {/* Row 1: QWER */}
              <button id="drumPad-Q" className="drum-pad drum-pad-kick" title="Q - Kick (K)">
                <span className="pad-name">Kick</span>
                <span className="pad-key">Q</span>
              </button>
              <button id="drumPad-W" className="drum-pad drum-pad-snare" title="W - Snare">
                <span className="pad-name">Snare</span>
                <span className="pad-key">W</span>
              </button>
              <button id="drumPad-E" className="drum-pad drum-pad-hihat-closed" title="E - Hi-Hat Closed">
                <span className="pad-name">Hi-Hat C</span>
                <span className="pad-key">E</span>
              </button>
              <button id="drumPad-R" className="drum-pad drum-pad-tom-high" title="R - Tom High">
                <span className="pad-name">Tom H</span>
                <span className="pad-key">R</span>
              </button>

              {/* Row 2: ASDF */}
              <button id="drumPad-A" className="drum-pad drum-pad-hihat-open" title="A - Hi-Hat Open">
                <span className="pad-name">Hi-Hat O</span>
                <span className="pad-key">A</span>
              </button>
              <button id="drumPad-S" className="drum-pad drum-pad-tom-mid" title="S - Tom Mid">
                <span className="pad-name">Tom M</span>
                <span className="pad-key">S</span>
              </button>
              <button id="drumPad-D" className="drum-pad drum-pad-tom-low" title="D - Tom Low">
                <span className="pad-name">Tom L</span>
                <span className="pad-key">D</span>
              </button>
              <button id="drumPad-F" className="drum-pad drum-pad-clap" title="F - Clap">
                <span className="pad-name">Clap</span>
                <span className="pad-key">F</span>
              </button>

              {/* Row 3: ZXCV */}
              <button id="drumPad-Z" className="drum-pad drum-pad-crash" title="Z - Crash">
                <span className="pad-name">Crash</span>
                <span className="pad-key">Z</span>
              </button>
              <button id="drumPad-X" className="drum-pad drum-pad-cowbell" title="X - Cowbell">
                <span className="pad-name">Cowbell</span>
                <span className="pad-key">X</span>
              </button>
              <button id="drumPad-C" className="drum-pad drum-pad-ride" title="C - Ride">
                <span className="pad-name">Ride</span>
                <span className="pad-key">C</span>
              </button>
              <button id="drumPad-V" className="drum-pad drum-pad-perc" title="V - Perc">
                <span className="pad-name">Perc</span>
                <span className="pad-key">V</span>
              </button>
            </div>

            <div className="drum-kit-legend">
              <p className="legend-title">Keyboard Layout:</p>
              <div className="keyboard-rows">
                <div className="keyboard-row">
                  <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd>
                </div>
                <div className="keyboard-row">
                  <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd>
                </div>
                <div className="keyboard-row">
                  <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> <kbd>V</kbd>
                </div>
              </div>
            </div>
          </section>

          {/* Info Section */}
          <section className="info-section">
            <div className="info-grid">
              <div className="info-card">
                <h3>🎥 Video Management</h3>
                <p>Add up to 6 YouTube videos and control each one individually with volume and tempo controls.</p>
              </div>
              <div className="info-card">
                <h3>🎚️ Mixing Controls</h3>
                <p>Crossfade between videos, adjust master volume, and apply delay/echo effects to create seamless transitions.</p>
              </div>
              <div className="info-card">
                <h3>🥁 Beat Generation</h3>
                <p>Use the interactive drum kit with 12 authentic drum sounds. Click or use keyboard shortcuts to play beats.</p>
              </div>
              <div className="info-card">
                <h3>📱 Fully Responsive</h3>
                <p>Works perfectly on desktop, tablet, and mobile. Touch-friendly controls optimized for all devices.</p>
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="mashup-footer">
          <p>YouTube Mashup DJ • Create, Mix & Share • No sign-up required</p>
        </footer>
      </div>
    </>
  );
}
