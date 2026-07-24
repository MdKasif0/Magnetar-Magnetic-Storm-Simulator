export type FieldTopologyMode = 'DIPOLE' | 'QUADRUPOLE' | 'MULTIPOLE';

export type FlareState = 
  | 'QUIET'
  | 'ENERGY_BUILDUP'
  | 'INSTABILITY'
  | 'RECONNECTION'
  | 'ERUPTION'
  | 'SHOCKWAVE'
  | 'RECOVERY';

export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra';

export type CameraMode = 'orbit' | 'polar' | 'flare_track' | 'free_fly';

export interface MagnetarParams {
  // Magnetar Core
  radius: number;                 // Stellar radius in sim units (default: 2.0)
  mass: number;                   // Solar masses (e.g., 1.4 M_sun)
  rotationPeriod: number;         // Seconds per rotation (0.001s - 10s)
  magneticFieldStrength: number;  // In 10^14 Gauss (1.0 to 100.0)
  magneticTilt: number;           // Tilt angle in degrees (0 - 90)
  twistFactor: number;            // Magnetic helicity/twist twist alpha (0 - 2.0)
  topologyMode: FieldTopologyMode;

  // Particle & Plasma Simulation
  particleCount: number;          // Total particles (5,000 - 250,000)
  plasmaDensity: number;          // Relative density (0.1 - 5.0)
  lorentzForceStrength: number;   // Magnetic confinement factor (0.1 - 3.0)
  
  // Relativistic Jets & Polar Caps
  jetBrightness: number;          // Jet luminosity (0 - 3.0)
  jetVelocity: number;            // Relativistic speed in fraction of c (0.5 - 0.99c)
  jetCollimation: number;         // Jet beam narrowness (0.5 - 3.0)

  // Reconnection & Flares
  reconnectionProbability: number; // Likelihood of field line snap (0 - 1.0)
  flareFrequency: number;          // Auto-flare trigger rate (0 - 1.0)
  autoFlaresEnabled: boolean;     // Enable periodic spontaneous flares

  // Multi-band Radiation Layers
  showSynchrotron: boolean;        // Blue/violet relativistic electron emission
  showCurvature: boolean;          // Magenta curved field line radiation
  showXRay: boolean;               // Intense white-blue thermal/burst polar emission
  showGamma: boolean;              // High energy gamma-ray polar cap glow
  showRadio: boolean;              // Soft amber magnetospheric radio envelope

  // Educational Overlays
  showFieldVectors: boolean;       // 3D vector arrows for B-field
  showAxisGeometry: boolean;       // Spin axis & magnetic axis lines
  showReconnectionZones: boolean;  // Hotspots where magnetic stress triggers snapping
  showLorentzForce: boolean;       // Vector arrows for F = q(v x B)
  showCurrentSheets: boolean;      // Equator/magnetospheric current disk
  showMagneticHeatmap: boolean;    // Magnetic field strength surface heatmap overlay

  // Camera & Visual Adjustments
  bloomIntensity: number;          // HDR glow threshold (0 - 3.0)
  exposure: number;                // Tone mapping exposure (0.2 - 3.0)
  timeScale: number;               // Simulation speed scalar (0.1 - 5.0)
  paused: boolean;                 // Pause time evolution
  quality: QualityLevel;           // Quality scaling factor
  cameraMode: CameraMode;          // Camera tracking state
  cinematicMode: boolean;          // Clean full screen recording mode
}

export interface TelemetryData {
  fps: number;
  frameTimeMs: number;
  bFieldGauss: string;             // e.g. "4.8 × 10¹⁴ G"
  bFieldTesla: string;             // e.g. "4.8 × 10¹⁰ T"
  rotationPeriodSec: number;
  spinFrequencyHz: number;
  activeParticles: number;
  plasmaTemperatureK: string;      // e.g. "8.5 × 10⁷ K"
  magneticEnergyJoules: string;    // e.g. "3.2 × 10⁴⁰ J"
  flareState: FlareState;
  flareEnergyJoules: string;
  reconnectionEventCount: number;
  jetSpeedC: number;               // e.g. 0.92c
}

export interface PresetConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  params: Partial<MagnetarParams>;
}
