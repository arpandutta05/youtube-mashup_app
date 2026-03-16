# YouTube Mashup DJ Remix Application

A fully responsive, interactive web application that allows users to create unique mashups from multiple YouTube videos with professional DJ-style mixing controls and a virtual drum kit.

## Features

### 🎥 Video Management
- Add multiple YouTube videos (up to 6) from standard YouTube URLs
- Visual preview cards with video thumbnails
- Individual volume and tempo controls per video
- Easy video removal

### 🎚️ Mixing Console
- **Master Volume Control**: Adjust overall output volume (0-100%)
- **Crossfading**: Smooth transitions between videos with real-time crossfade slider (0-100%)
- **Play/Pause/Stop Controls**: Full playback control buttons
- **Playback Management**: Play, pause, and stop functionality for all videos

### 🎵 Advanced Effects
- **Delay/Echo Effects**: 
  - Adjustable delay time (50-500ms)
  - Feedback control (0-0.8)
  - Wet/Dry mix control (0-100%)
- **Effects Toggle**: Enable/disable all effects with one switch

### 🥁 Virtual Drum Kit
- **12 Interactive Drum Pads**:
  - Kick (K)
  - Snare (W)
  - Hi-Hat Closed (E)
  - Hi-Hat Open (A)
  - Tom High (R)
  - Tom Mid (S)
  - Tom Low (D)
  - Clap (F)
  - Crash (Z)
  - Cowbell (X)
  - Ride (C)
  - Perc (V)

- **Dual Interaction Methods**:
  - **Mouse/Touch**: Click or tap drum pads
  - **Keyboard**: Press QWERTY/ASDF/ZXCV keys
  
- **Audio Synthesis**: Web Audio API-generated authentic drum sounds
- **Visual Feedback**: Pads light up and scale when activated
- **Color Coding**: Each drum pad has a unique color for easy identification

### 📱 Responsive Design
- **Mobile-First Approach**: Optimized for phones (320px+)
- **Tablet Support**: Enhanced layout for tablets (768px+)
- **Desktop Experience**: Full feature visibility on desktop (1024px+)
- **Touch-Friendly**: All controls designed for touch interaction
- **Adaptive Layouts**: Grid and flex layouts that adjust to screen size

### 🎨 User Interface
- **Dark DJ-Inspired Theme**: Modern dark background with neon accents
- **Gradient Effects**: Cyan-to-purple gradient accents throughout
- **Smooth Animations**: Subtle transitions on all interactive elements
- **Visual Hierarchy**: Clear section organization with headers and spacing
- **Real-Time Feedback**: Value displays update as controls change

## Technology Stack

- **Frontend**: Pure JavaScript (ES6+) - No TypeScript
- **Framework**: Next.js 16 (SSR/Static Generation)
- **Styling**: Custom CSS3 with CSS Variables
- **Audio**: Web Audio API for effects and drum synthesis
- **Video**: YouTube IFrame API (handled client-side)

## File Structure

```
app/
├── page.jsx              # Main React component (Client-side)
├── mashup.css            # Complete styling (959 lines)
└── layout.tsx            # Root layout (unchanged)

public/
└── mashup.js             # Pure JavaScript app logic (450+ lines)

lib/
├── constants.js          # Constants and configurations
├── urlValidator.js       # YouTube URL validation
├── drumSounds.js         # Drum sound generation
└── audioEffects.js       # Web Audio API effects
```

## How to Use

### Adding Videos
1. Enter a YouTube URL in the input field (supports youtube.com, youtu.be, and Shorts)
2. Click "+ Add Video" or press Enter
3. Video card appears with preview thumbnail
4. Repeat for up to 6 videos

### Controlling Videos
- **Volume**: Adjust the volume slider for each video (0-100%)
- **Tempo**: Adjust playback speed (0.5x to 2x)
- **Crossfade**: Use the crossfade slider to transition between Video 1 and Video 2
- **Master Volume**: Control overall output level

### Using Effects
1. Enable effects by toggling the "Effects" switch
2. Adjust delay time (50-500ms)
3. Adjust delay feedback (0-0.8)
4. Adjust wet/dry mix percentage (0-100%)

### Playing Drums
- **Click Method**: Click any drum pad
- **Keyboard Method**: Press keys Q/W/E/R (row 1), A/S/D/F (row 2), Z/X/C/V (row 3)
- Pads show visual feedback when triggered
- Each sound has authentic drum synthesis

## Responsive Breakpoints

- **Mobile**: 320px - optimized touch controls
- **Tablet**: 768px - expanded layouts
- **Desktop**: 1024px - full feature view
- **Large Desktop**: 1440px - maximum width container

## Browser Compatibility

- **Chrome/Edge**: Full support (Recommended)
- **Firefox**: Full support
- **Safari**: Full support (iOS 14+)
- **Mobile Browsers**: Full support with touch optimization

## Technical Highlights

### Audio Processing
- Web Audio API for effects and drum synthesis
- Gain nodes for volume control
- Delay nodes for echo effects
- Oscillators and buffer sources for drum sounds
- Smooth parameter ramping for natural transitions

### Event Handling
- Event delegation for efficient drum pad handling
- Keyboard event mapping for drum interaction
- Real-time slider feedback
- Input validation for YouTube URLs
- State management for app configuration

### CSS Features
- CSS custom properties (variables) for theming
- CSS Grid for responsive layouts
- Flexbox for component alignment
- CSS animations for smooth interactions
- Gradient backgrounds for visual appeal
- Media queries for device optimization

## Future Enhancement Ideas

- Beat detection and auto-sync
- Audio visualization (waveform/spectrum)
- Preset saving/loading
- Recording and export functionality
- More drum sounds and instruments
- Tempo/BPM detection
- Keyboard shortcuts guide modal
- Dark/Light theme toggle
- Volume history/undo

## Notes

- YouTube videos play in browser using iframe (requires internet)
- Audio effects are processed client-side using Web Audio API
- Drum sounds are synthesized in real-time (no external audio files needed)
- Maximum 6 videos for optimal performance
- No data is stored or sent to external servers

## Performance Tips

- Use modern browsers for best performance
- Close other tabs to reduce CPU usage
- Lower Master Volume if experiencing audio distortion
- Disable effects if animations feel sluggish on mobile

---

Created with pure JavaScript and modern web APIs. Enjoy creating your mashups!
