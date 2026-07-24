# Magnetar Magnetic Storm Simulator

> **A 4K-Ready Interactive Astrophysics Visualization Platform** simulating the extreme magnetosphere, relativistic plasma dynamics, dipole field twisting, magnetic reconnection, and giant gamma-ray flares surrounding a magnetar.

Inspired by visualizations from **NASA**, **ESA**, **Chandra X-ray Observatory**, and modern plasma magnetohydrodynamics (MHD) research. Built with **TypeScript**, **React**, **Three.js**, **WebGL**, and **Tailwind CSS**.

---

## 🌟 Visual & Physics Highlights

### ⚡ 1. Physics Engines & Solver Models
- **Runge-Kutta 4 (RK4) Field Line Integrator (`MagneticFieldSolver.ts`)**:
  - Calculates 3D magnetic field vectors $\vec{B}(\vec{r})$ combining Dipole, Quadrupole, and Multipole harmonic fields.
  - Simulates magnetic helicity and field line twisting ($\vec{B}_{\text{twisted}} = \vec{B} + \alpha (\hat{r} \times \vec{B})$).
- **GPU Relativistic Plasma System (`PlasmaEngine.ts`)**:
  - Up to 150,000+ charged particles trapped along magnetic flux loops following Lorentz force kinetics ($\vec{F} = q(\vec{v} \times \vec{B})$).
  - Guiding-center motion, polar magnetic mirror point reflections, and relativistic polar jet ejection ($v \approx 0.85 - 0.99c$).
- **Magnetic Reconnection & Giant Flares (`ReconnectionSolver.ts` & `FlareGenerator.ts`)**:
  - Helicity stress accumulation state machine: `QUIET` $\rightarrow$ `BUILDUP` $\rightarrow$ `RECONNECTION` $\rightarrow$ `ERUPTION` $\rightarrow$ `SHOCKWAVE` $\rightarrow$ `RECOVERY`.
  - Reconnection snaps with expanding energetic shockwaves releasing up to $10^{41} \text{ Joules}$ of simulated flare energy.

### 🎨 2. Shaders & Visual Aesthetics
- **Neutron Star Core Shader**: Dynamic thermography lava shader with convective noise, white-blue magnetic polar caps, and fresnel atmospheric lighting.
- **Relativistic Polar Jets**: Double-cone volumetric jet shaders with inner relativistic beam cores and helical jet twist around the magnetic axis.
- **Multi-Band Spectrum Layers**: Toggleable emission envelopes for Synchrotron (Blue), Curvature (Magenta), X-Ray Thermal Bursts (Cyan-White), Gamma-Ray (White), and Radio (Gold).
- **Equatorial Accretion Disk**: Plasma current disk and gravitational lensing halo ring around the compact magnetar core.

### 🎥 3. Screen Recording & Cinematic Mode (For Twitter / YouTube / X)
- **1-Click "Cinematic Record Mode"**: Hides UI panels, enables smooth 360° orbital camera rotation, ramps up particle density and bloom, and displays a sleek 4K watermark (`MAGNETAR // 4K VISUALIZATION`).
- **10 Astrophysics Presets**:
  1. *Typical Magnetar*
  2. *Quiet Magnetosphere*
  3. *Strong Magnetic Storm*
  4. *Giant Magnetar Flare*
  5. *Extreme Field ($10^{15} \text{ Gauss}$)*
  6. *High Plasma Density*
  7. *Rapid Rotation (Ms Pulsar)*
  8. *Slow Rotation*
  9. *Educational Science Mode*
  10. *Cinematic Showcase*

---

## 🛠️ Tech Stack

- **Core**: TypeScript, React 19, Vite
- **3D Graphics & Physics**: Three.js, `@react-three/fiber`, `@react-three/drei`, GLSL Shaders
- **Styling**: Tailwind CSS v4, Lucide Icons

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and `npm`

### Installation

```bash
# Clone the repository
git clone https://github.com/MdKasif0/Magnetar-Magnetic-Storm-Simulator.git

# Navigate into the directory
cd Magnetar-Magnetic-Storm-Simulator

# Install dependencies
npm install

# Start the local development server
npm run dev
```

Open `http://127.0.0.1:5173` in your browser to launch the simulator.

---

## 📊 Live Telemetry Metrics

- **Magnetic Field ($B_0$)**: $10^{14} - 10^{15} \text{ Gauss}$ ($10^{10} - 10^{11} \text{ Tesla}$)
- **Spin Frequency**: Hz / Rotation Period (Seconds)
- **Plasma Temperature**: $10^7 \text{ Kelvin}$
- **Magnetic Energy**: $10^{40} \text{ Joules}$
- **Flare Energy Released**: $10^{41} \text{ Joules}$
- **Relativistic Jet Speed**: $0.85c - 0.99c$

---

## 📄 License

MIT License. Open source for educational and scientific visualization use.
