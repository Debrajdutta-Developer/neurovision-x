# NeuroVision X: Future Human Interface Simulator

An ultra-futuristic, production-ready React + TypeScript cybernetic interface simulation dashboard. Built to demonstrate high-interaction web applications, 60 FPS Canvas visualizers, and raw Web Audio API synthesis mimicking the telemetry dashboard of human implants in the year 2050.

🧠 **Disclaimer**: *This application is a scientific/science-fiction simulation dashboard. All medical, neural synchronization, and biometric telemetry parameters are mock estimations and simulated calculations.*

---

## 🚀 What It Does & How It Works

**NeuroVision X** simulates the primary telemetry console of a cybernetic human implant. The interface is divided into a symmetric 3-column dashboard designed to give visualizers ample screenspace:

1. **Left Deck: Calibrations & Bio-Telemetry**
   - **Sensory Calibrations**: Individual sliders to adjust the bandwidth of visual, motor, auditory, cognitive, and memory channels. Each channel has an animated micro-wave canvas drawing waves proportional to its parameter values.
   - **Biometrics & Waves (ECG/EEG)**: 
     - **ECG Pulse Wave**: Synthesizes and plots a scrolling heart graph (PQRST wave) dynamically responding to changes in cardiac output.
     - **EEG Spectrum**: Overlays active brainwave bands (Beta, Alpha, and Gamma) rendering mental state fluctuations.
   - **Core Vitals**: Live-fluctuating telemetry representing cerebral core temperature, latency jitter (ms), stress coefficients, and synchrony rate.

2. **Center Deck: Optic HUD & Debugger CLI**
   - **Cybernetic Optic HUD**: Animated 60 FPS lens simulation. Swaps optic feeds between:
     - `Cortex`: Web of neural node firings, rotating dials, and active memory registries.
     - `Thermal`: Heatmap profiles with range distance trackers and target temperature lock-ons.
     - `Sonar`: Concentric sweep radar showing distance, speed, and hazard signals.
     - `Threat`: Auto-acquiring bounding targets and crosshair locks.
   - **Telemetry CLI Console**: A mockup terminal console where users can submit actual commands to manipulate the interface. Includes quick-actions for command execution.

3. **Right Deck: Cortex Map & Cognitive Exercises**
   - **Cortex Mapping System**: Clickable stylized SVG vector layout of the human brain lobes. Click a lobe to examine its dopamine concentration, adjust its activity firing rate, or trigger **Cortex Overdrive** (which overloads parameters, spike vitals, and changes the theme to alert warning).
   - **Cognitive Exercises**: Toggles between:
     - `Impulse Align`: Adjust sine wave sliders (frequency and amplitude) to match the pulsing carrier wave. Alignment achieves resonance lock.
     - `Recall Matrix`: A memory recall decryption game (coordinate memorization on a 3x3 grid). Success stabilizes memory channels, while failures cause system drift and latency penalties.

4. **Master Volume & CRT Filters**
   - **Web Audio Synth**: Triggers continuous 55Hz low-hum fusion core background drone, warning alerts, micro-dose injection hums, alignment sweeps, and buttons beep feedback.
   - **CRT Overlay**: Renders simulated retro scanlines and cathode flicker screen effects.

---

## 🛠️ How It Was Made (Tech Stack)

The project is architected using a clean, modern, and highly modular frontend stack:

- **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/) (for robust type safety).
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) combined with standard custom CSS tokens for cyber neon borders, polygon clips, glassmorphism panels, and scanline animations.
- **State Management**: React Context Layer (`NeuroContext.tsx`) coordinating biometrics parameters, doses, lobes, visual feeds, and logs.
- **Canvas Rendering**: Optimized 60 FPS 2D HTML5 Canvases drawing ECG heart beats, EEG spectrums, and optic target animations with double-buffering.
- **Audio Engine**: Web Audio API (oscillators, biquad filters, exponential gain nodes) generating synth tones on the fly.
- **Icons**: [Lucide React](https://lucide.dev/).

---

## 💻 Getting Started / Running Locally

Follow these instructions to clone, copy, and run the project locally in your shell terminal:

### 1. Clone the Repository
```bash
git clone https://github.com/debrajdutta-developer/neurovision-x.git
cd neurovision-x
```

### 2. Install Project Dependencies
Use your package manager to install React, TypeScript, and Tailwind configurations:
```bash
npm install
```

### 3. Start the Development Server
Launch Vite's hot-reload local development server:
```bash
npm run dev
```

### 4. Build for Production
To compile and optimize the app for a production-ready deploy folder:
```bash
npm run build
```

---

## 🎹 Keyboard Shortcuts
When inside the simulator console, you can use these shortcuts to quickly toggle master functions:
- `Ctrl + M`: Toggle cybernetic audio feedback synth drone (ON / MUTED).
- `Ctrl + K`: Toggle CRT overlay scanlines filter (ON / OFF).

---

## 📟 CLI Commands List
Enter these directives directly inside the debug console to configure the simulator parameters:
- `/help` - Displays the list of available commands.
- `/sync` - Run neural sweep diagnostics (boosts synchrony offset).
- `/inject [dopamine | adrenaline | serotonin | endorphins]` - Saturate implant chemical receptors.
- `/overdrive [frontal | parietal | occipital | temporal | cerebellum]` - Force/Abort overdrive status on a specific lobe.
- `/filter [cortex | thermal | sonar | threat]` - Change the Optic Lens filter view.
- `/calibrate [visual | motor | auditory | cognitive | memory] [0-100]` - Re-align channel bandwidth.
- `/sound [on | off]` - Turn audio synth hums on/off.
- `/clear` - Purge console terminal history.
- `/reboot` - Run emergency interface reload.
