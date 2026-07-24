# 🌌 Magnetar Magnetic Storm Simulator

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![React 19](https://img.shields.io/badge/React-19.0-61DAFB?logo=react)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-r170-black?logo=three.js)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

**An Advanced Browser-Based 4K Astrophysical Visualization Platform**  
*Simulating ultra-strong magnetic fields ($10^{14} - 10^{15} \text{ Gauss}$), relativistic electron-positron pair plasma, magnetic helicity reconnection, and cataclysmic giant gamma-ray flares.*

[Live Demo](http://127.0.0.1:5173/) • [Key Features](#-key-features) • [Physics Engine](#-physics--mathematical-models) • [Presets](#-astrophysical-simulation-presets) • [Getting Started](#-getting-started)

---

</div>

## 📌 Overview

The **Magnetar Magnetic Storm Simulator** is a high-performance, GPU-accelerated scientific visualization inspired by observational magnetar astrophysics (**NASA**, **ESA**, **Chandra X-ray Observatory**, and modern **Magnetohydrodynamics (MHD)** plasma simulations).

Magnetars are compact, ultra-dense neutron stars possessing the most extreme magnetic fields in the known universe—over **100 million times stronger** than any laboratory magnet on Earth. This interactive application visualizes the dynamic interplay between twisting magnetospheric flux loops, relativistic charged particle gyromotion, magnetic reconnection snaps, and violent giant gamma-ray flare shockwaves in real time.

---

## ⚡ Key Features

- **🌐 3D Interactive Magnetosphere Solver**:
  - Continuous 4th-Order Runge-Kutta (**RK4**) vector field line integration.
  - Dynamically twisted magnetic helicity loops ($\vec{B}_{\text{twisted}} = \vec{B} + \alpha (\hat{r} \times \vec{B})$).
  - Toggles for **Dipole**, **Quadrupole**, and complex **Multipole** harmonic field topologies.
- **⚡ GPU Relativistic Plasma System**:
  - Up to **150,000+ charged particles** simulated under relativistic Lorentz forces ($\vec{F} = q(\vec{v} \times \vec{B})$).
  - Guiding-center parallel flow, magnetic mirror point reflections near polar caps, and relativistic polar jet ejection ($v \approx 0.85 - 0.99c$).
- **💥 Cataclysmic Giant Magnetar Flares**:
  - Helicity stress accumulation state machine: `QUIET` $\rightarrow$ `ENERGY_BUILDUP` $\rightarrow$ `INSTABILITY` $\rightarrow$ `RECONNECTION` $\rightarrow$ `ERUPTION` $\rightarrow$ `SHOCKWAVE` $\rightarrow$ `RECOVERY`.
  - Reconnection line snapping releasing up to **$10^{41} \text{ Joules}$** of simulated flare energy with expanding volumetric shockwave fronts.
- **🌈 Multi-Band Electromagnetic Spectrum**:
  - Independent emission layers for **Synchrotron Radiation** (Blue), **Curvature Radiation** (Magenta), **X-Ray Thermal Bursts** (Cyan-White), **Gamma-Ray Flare Envelopes** (White), and **Radio Frequency** halos (Gold).
- **📹 4K Cinematic Screen Recording Mode**:
  - 1-Click clean recording mode that hides UI panels, enables smooth 360° orbital camera rotation, ramps up particle density, and displays a sleek 4K video watermark (`MAGNETAR // 4K VISUALIZATION`).
- **📊 Real-Time Scientific Telemetry HUD**:
  - Live measurements for magnetic field strength ($B_0$), Tesla conversion, spin frequency (Hz), magnetospheric energy ($10^{40} \text{ Joules}$), active particle count, plasma temperature ($10^7 \text{ K}$), relativistic jet velocity, and frame rate (60 FPS).

---

## 🔬 Physics & Mathematical Models

```
                   ┌─────────────────────────────────────────┐
                   │    MAGNETAR STELLAR CORE RADIUS R       │
                   └────────────────────┬────────────────────┘
                                        │
             ┌──────────────────────────┴──────────────────────────┐
             ▼                                                     ▼
┌──────────────────────────┐                             ┌──────────────────────────┐
│   MAGNETIC FIELD B(r)    │                             │  LORENTZ PLASMA KINETICS │
│ Dipole, Quadrupole, RK4  │                             │  F = q (E + v x B)       │
└────────────┬─────────────┘                             └────────────┬─────────────┘
             │                                                        │
             ▼                                                        ▼
┌──────────────────────────┐                             ┌──────────────────────────┐
│ HELICITY & TWIST STRESS  │                             │ POLAR JET ACCELERATION   │
│ B_twist = α(r_hat x B)   │                             │ v_jet ≈ 0.85c - 0.99c    │
└────────────┬─────────────┘                             └────────────┬─────────────┘
             │                                                        │
             └──────────────────────────┬─────────────────────────────┘
                                        │
                                        ▼
                   ┌─────────────────────────────────────────┐
                   │ MAGNETIC RECONNECTION & GIANT FLARES    │
                   │ Energy Release E_flare ≈ 10⁴¹ Joules    │
                   └─────────────────────────────────────────┘
```

### 1. Dipole Magnetic Field Equation
$$\vec{B}_{\text{dipole}}(\vec{r}) = \frac{B_0 R^3}{r^3} \left[ 3(\hat{m} \cdot \hat{r})\hat{r} - \hat{m} \right]$$

Where:
- $B_0$ is the equatorial magnetic field strength ($10^{14} - 10^{15} \text{ Gauss}$).
- $R$ is the stellar radius ($10 \text{ km}$ equivalent in simulation units).
- $\hat{m}$ is the unit vector along the magnetic dipole axis, inclined at angle $\theta_{\text{tilt}}$ relative to the spin axis.

### 2. Lorentz Particle Kinetics & Parallel Confinement
Charged electron-positron ($e^+ e^-$) pair particles experience relativistic magnetic confinement:
$$\vec{F} = q \left( \vec{E} + \vec{v} \times \vec{B} \right)$$
$$\vec{v} = v_\parallel \hat{b} + \vec{v}_{\perp, \text{gyro}}$$

Near the magnetic cap mirror points, magnetic gradient forces ($\nabla B$) reflect particles along magnetic flux tubes back into the magnetosphere.

### 3. Magnetic Helicity & Reconnection Stress
Twisting crustal motion pumps electrical currents into the magnetosphere, adding a toroidal twist component:
$$\vec{B}_{\text{total}} = \vec{B}_{\text{potential}} + \alpha \left( \hat{r} \times \vec{B} \right)$$

When stress accumulates beyond critical thresholds, oppositely directed magnetic lines reconnect explosively, releasing stored magnetic energy ($E \sim 10^{41} \text{ Joules}$).

---

## 🎨 Astrophysical Simulation Presets

The simulator includes **10 pre-configured astrophysics environments** for instant analysis:

| Preset Name | $B_0$ Strength | Twist ($\alpha$) | Jet Velocity | Key Visual & Physical Focus |
| :--- | :---: | :---: | :---: | :--- |
| **Typical Magnetar** | $1.5 \times 10^{15} \text{ G}$ | $0.60$ | $0.85c$ | Standard active magnetosphere with steady jets and dipole field loops. |
| **Quiet Magnetosphere** | $8.0 \times 10^{14} \text{ G}$ | $0.10$ | $0.80c$ | Minimal turbulence; ideal for analyzing fundamental dipole vector geometry. |
| **Strong Magnetic Storm** | $4.5 \times 10^{15} \text{ G}$ | $1.60$ | $0.92c$ | Highly twisted helicity, dense plasma streams, and frequent reconnection snaps. |
| **Giant Magnetar Flare** | $8.0 \times 10^{15} \text{ G}$ | $1.90$ | $0.98c$ | Energetic reconnection flare producing cataclysmic gamma-ray shockwaves. |
| **Extreme Field ($10^{15}\text{ G}$)**| $1.0 \times 10^{16} \text{ G}$ | $1.40$ | $0.98c$ | Ultra-intense multipole harmonics and maximum Lorentz particle acceleration. |
| **High Plasma Density** | $1.5 \times 10^{15} \text{ G}$ | $0.60$ | $0.85c$ | Dense electron-positron pair plasma loops with glowing particle streams. |
| **Rapid Rotation (Ms Pulsar)**| $1.5 \times 10^{15} \text{ G}$ | $1.20$ | $0.95c$ | Millisecond spin period causing magnetic frame-dragging and cap skewing. |
| **Slow Rotation** | $1.5 \times 10^{15} \text{ G}$ | $0.30$ | $0.80c$ | Extended rotation period for detailed inspection of field line RK4 paths. |
| **Educational Science Mode**| $1.5 \times 10^{15} \text{ G}$ | $0.60$ | $0.85c$ | High-contrast 3D vector grid, dipole spin axis, and current sheet planes. |
| **Cinematic Showcase** | $1.5 \times 10^{15} \text{ G}$ | $0.60$ | $0.85c$ | Auto-orbiting showcase camera with rich starfield and volumetric bloom. |

---

## 💻 Technical Architecture & Codebase

```
src/
├── App.tsx                        # Master layout & telemetry state manager
├── index.css                      # Sci-Fi glassmorphism CSS & Tailwind imports
├── main.tsx                       # React DOM entry point
├── physics/                       # Core Astrophysical Physics Engine
│   ├── FlareGenerator.ts          # Giant flare lifecycle state machine
│   ├── MagneticFieldSolver.ts     # Dipole, Quadrupole, Multipole & RK4 field line tracer
│   ├── PlasmaEngine.ts            # Relativistic Lorentz particle dynamics engine
│   └── ReconnectionSolver.ts      # Magnetic line snapping & shockwave physics
├── components/
│   ├── canvas/                    # 3D Three.js & React Three Fiber Components
│   │   ├── DeepSpaceBackground.tsx # Starfield & volumetric cosmic dust background
│   │   ├── EducationalOverlays.tsx # 3D B-field vector grid, axis lines & current sheets
│   │   ├── MagnetarCanvas.tsx     # Main R3F Canvas & frame loop manager
│   │   ├── MagnetarCore.tsx       # Thermography lava surface shader & magnetic cap glow
│   │   ├── MagneticFieldLines.tsx # Zero-garbage BufferGeometry magnetic line renderer
│   │   ├── PlasmaParticles.tsx    # GPU Instanced point cloud particle stream
│   │   ├── ReconnectionFlares.tsx # Reconnection flash points & flare shockwaves
│   │   ├── RelativisticJets.tsx   # Collimated polar jet cones & relativistic beam cores
│   │   └── VolumetricRadiation.tsx# Synchrotron, X-ray & Gamma-ray emission envelopes
│   └── ui/                        # User Interface Components
│       ├── ControlDrawer.tsx      # Tabbed parameter control drawer
│       ├── EducationalModal.tsx   # Astrophysics guide & magnetar science explainer
│       ├── HeaderHUD.tsx          # Sci-Fi top title bar, presets & recording toggles
│       └── TelemetryPanel.tsx     # Live scientific metrics panel
├── types/
│   └── magnetar.ts                # TypeScript type definitions
└── utils/
    ├── math.ts                    # Vector math, RK4 integrator & unit converters
    └── presets.ts                 # 10 Astrophysics simulation presets
```

---

## 📦 Getting Started

### Prerequisites

Ensure you have **Node.js (v18.0+)** and **npm** installed on your system.

### Local Installation & Development

```bash
# 1. Clone the repository
git clone https://github.com/MdKasif0/Magnetar-Magnetic-Storm-Simulator.git

# 2. Navigate into the project directory
cd Magnetar-Magnetic-Storm-Simulator

# 3. Install dependencies
npm install

# 4. Start the local development server
npm run dev
```

Navigate to `http://127.0.0.1:5173` in your modern browser (Chrome, Edge, Firefox, Safari).

### Production Build

```bash
# Compile TypeScript & bundle production build
npm run build

# Preview production build locally
npm run preview
```

---

## ⚡ Performance & Optimization

- **Zero-Garbage Render Loop**: Magnetic field line vertices and particle buffer attributes are updated in pre-allocated `Float32Array` buffers directly in GPU memory, avoiding per-frame React state thrashing or garbage collection pauses.
- **Throttled Telemetry Updates**: React UI telemetry text updates are throttled to 10 Hz (every 100ms) while WebGL 3D rendering executes smoothly at **60 FPS**.
- **Instanced GPU Particle Streams**: Up to 150,000+ particles rendered via single-draw call instanced buffer geometries.

---

## 📚 References & Further Reading

1. **Duncan, R. C., & Thompson, C. (1992)**. *Formation of Very Strongly Magnetized Neutron Stars: Implications for Gamma-Ray Bursts*. The Astrophysical Journal, 392, L9.
2. **Kouveliotou, C., et al. (1998)**. *An Soft Gamma Repeater Periodicity Identified with a Magnetar*. Nature, 393, 235-237.
3. **Chandra X-ray Observatory**: [Magnetars & Neutron Stars Research](https://chandra.harvard.edu/)
4. **NASA High Energy Astrophysics Science Archive (HEASARC)**: [Magnetar Catalog](https://heasarc.gsfc.nasa.gov/)

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">

*Developed with passion for high-performance scientific visualization and astrophysics.*

</div>
