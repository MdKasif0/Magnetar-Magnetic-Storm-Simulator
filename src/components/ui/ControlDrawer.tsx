import React, { useState } from 'react';
import { 
  Sliders, 
  Orbit, 
  Wind, 
  Sun, 
  Eye, 
  Camera, 
  ChevronRight, 
  Settings
} from 'lucide-react';
import type { MagnetarParams, FieldTopologyMode, CameraMode } from '../../types/magnetar';

interface ControlDrawerProps {
  params: MagnetarParams;
  setParams: React.Dispatch<React.SetStateAction<MagnetarParams>>;
  onTriggerFlare: () => void;
}

export const ControlDrawer: React.FC<ControlDrawerProps> = ({
  params,
  setParams,
  onTriggerFlare,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'field' | 'plasma' | 'flares' | 'radiation' | 'overlays'>('field');

  const updateParam = <K extends keyof MagnetarParams>(key: K, value: MagnetarParams[K]) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div
      className={`fixed top-20 right-4 z-20 transition-all duration-300 pointer-events-auto ${
        isOpen ? 'w-80' : 'w-12'
      }`}
    >
      {/* Toggle Drawer Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute -left-10 top-2 glass-panel p-2 rounded-l-xl text-cyan-400 hover:text-white transition cursor-pointer"
        title={isOpen ? 'Collapse Controls' : 'Expand Controls'}
      >
        {isOpen ? <ChevronRight className="w-5 h-5" /> : <Sliders className="w-5 h-5" />}
      </button>

      {isOpen && (
        <div className="glass-panel p-4 rounded-xl space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 font-bold">
              <Settings className="w-4 h-4 text-cyan-400" />
              <span>SIMULATION PARAMETERS</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="grid grid-cols-5 gap-1 bg-gray-950/60 p-1 rounded-lg border border-cyan-500/20 text-xs font-mono">
            <button
              onClick={() => setActiveTab('field')}
              className={`p-1.5 rounded flex justify-center items-center ${
                activeTab === 'field' ? 'bg-cyan-500/30 text-cyan-300 font-bold' : 'text-gray-400 hover:text-white'
              }`}
              title="Magnetic Field"
            >
              <Orbit className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('plasma')}
              className={`p-1.5 rounded flex justify-center items-center ${
                activeTab === 'plasma' ? 'bg-cyan-500/30 text-cyan-300 font-bold' : 'text-gray-400 hover:text-white'
              }`}
              title="Plasma & Jets"
            >
              <Wind className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('flares')}
              className={`p-1.5 rounded flex justify-center items-center ${
                activeTab === 'flares' ? 'bg-cyan-500/30 text-cyan-300 font-bold' : 'text-gray-400 hover:text-white'
              }`}
              title="Flares & Reconnection"
            >
              <Sun className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('radiation')}
              className={`p-1.5 rounded flex justify-center items-center ${
                activeTab === 'radiation' ? 'bg-cyan-500/30 text-cyan-300 font-bold' : 'text-gray-400 hover:text-white'
              }`}
              title="Multi-band Radiation"
            >
              <Eye className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('overlays')}
              className={`p-1.5 rounded flex justify-center items-center ${
                activeTab === 'overlays' ? 'bg-cyan-500/30 text-cyan-300 font-bold' : 'text-gray-400 hover:text-white'
              }`}
              title="Overlays & Camera"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* TAB 1: MAGNETIC FIELD CONTROLS */}
          {activeTab === 'field' && (
            <div className="space-y-3.5 text-xs font-mono">
              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Field Strength (B₀):</span>
                  <span className="text-cyan-400 font-bold">{params.magneticFieldStrength} × 10¹⁴ G</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="100.0"
                  step="1.0"
                  value={params.magneticFieldStrength}
                  onChange={(e) => updateParam('magneticFieldStrength', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Rotation Period (P):</span>
                  <span className="text-cyan-400 font-bold">{params.rotationPeriod}s</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="10.0"
                  step="0.1"
                  value={params.rotationPeriod}
                  onChange={(e) => updateParam('rotationPeriod', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Magnetic Axis Tilt:</span>
                  <span className="text-cyan-400 font-bold">{params.magneticTilt}°</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="1"
                  value={params.magneticTilt}
                  onChange={(e) => updateParam('magneticTilt', parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Magnetic Helicity (Twist):</span>
                  <span className="text-cyan-400 font-bold">{params.twistFactor.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="2.0"
                  step="0.05"
                  value={params.twistFactor}
                  onChange={(e) => updateParam('twistFactor', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="text-gray-300 mb-1">Field Topology Mode:</div>
                <div className="grid grid-cols-3 gap-1.5 bg-gray-950/80 p-1 rounded-lg border border-cyan-500/20">
                  {(['DIPOLE', 'QUADRUPOLE', 'MULTIPOLE'] as FieldTopologyMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => updateParam('topologyMode', mode)}
                      className={`py-1 text-[10px] rounded transition cursor-pointer ${
                        params.topologyMode === mode
                          ? 'bg-cyan-500/30 text-cyan-300 font-bold border border-cyan-500/40'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PLASMA & RELATIVISTIC JETS */}
          {activeTab === 'plasma' && (
            <div className="space-y-3.5 text-xs font-mono">
              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Particle Count:</span>
                  <span className="text-cyan-400 font-bold">{params.particleCount.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="150000"
                  step="5000"
                  value={params.particleCount}
                  onChange={(e) => updateParam('particleCount', parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Plasma Density:</span>
                  <span className="text-cyan-400 font-bold">{params.plasmaDensity.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="5.0"
                  step="0.1"
                  value={params.plasmaDensity}
                  onChange={(e) => updateParam('plasmaDensity', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Lorentz Confinement:</span>
                  <span className="text-cyan-400 font-bold">{params.lorentzForceStrength.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="3.0"
                  step="0.1"
                  value={params.lorentzForceStrength}
                  onChange={(e) => updateParam('lorentzForceStrength', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Polar Jet Velocity:</span>
                  <span className="text-cyan-400 font-bold">{params.jetVelocity.toFixed(2)}c</span>
                </div>
                <input
                  type="range"
                  min="0.50"
                  max="0.99"
                  step="0.01"
                  value={params.jetVelocity}
                  onChange={(e) => updateParam('jetVelocity', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Jet Brightness:</span>
                  <span className="text-cyan-400 font-bold">{params.jetBrightness.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="3.0"
                  step="0.1"
                  value={params.jetBrightness}
                  onChange={(e) => updateParam('jetBrightness', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* TAB 3: FLARES & RECONNECTION */}
          {activeTab === 'flares' && (
            <div className="space-y-3.5 text-xs font-mono">
              <button
                onClick={onTriggerFlare}
                className="w-full py-2 bg-gradient-to-r from-amber-500/30 to-red-500/30 hover:from-amber-500/40 hover:to-red-500/40 border border-amber-500/50 text-amber-200 font-bold rounded-lg transition text-glow-flare cursor-pointer"
              >
                ⚡ TRIGGER GIANT MAGNETAR FLARE
              </button>

              <div className="flex items-center justify-between text-gray-300 py-1">
                <span>Spontaneous Flares:</span>
                <input
                  type="checkbox"
                  checked={params.autoFlaresEnabled}
                  onChange={(e) => updateParam('autoFlaresEnabled', e.target.checked)}
                  className="w-4 h-4 accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Reconnection Probability:</span>
                  <span className="text-cyan-400 font-bold">{(params.reconnectionProbability * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={params.reconnectionProbability}
                  onChange={(e) => updateParam('reconnectionProbability', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Flare Frequency:</span>
                  <span className="text-cyan-400 font-bold">{(params.flareFrequency * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={params.flareFrequency}
                  onChange={(e) => updateParam('flareFrequency', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* TAB 4: MULTI-BAND RADIATION */}
          {activeTab === 'radiation' && (
            <div className="space-y-2.5 text-xs font-mono">
              <div className="text-gray-300 mb-1 font-bold">Electromagnetic Spectrum Layers:</div>

              <label className="flex items-center justify-between p-2 rounded bg-gray-950/40 border border-cyan-500/20 cursor-pointer">
                <span className="text-cyan-300">Synchrotron Radiation (Blue)</span>
                <input
                  type="checkbox"
                  checked={params.showSynchrotron}
                  onChange={(e) => updateParam('showSynchrotron', e.target.checked)}
                  className="w-4 h-4 accent-cyan-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded bg-gray-950/40 border border-purple-500/20 cursor-pointer">
                <span className="text-purple-300">Curvature Radiation (Magenta)</span>
                <input
                  type="checkbox"
                  checked={params.showCurvature}
                  onChange={(e) => updateParam('showCurvature', e.target.checked)}
                  className="w-4 h-4 accent-purple-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded bg-gray-950/40 border border-cyan-500/20 cursor-pointer">
                <span className="text-cyan-200">X-Ray Thermal Bursts (Cyan-White)</span>
                <input
                  type="checkbox"
                  checked={params.showXRay}
                  onChange={(e) => updateParam('showXRay', e.target.checked)}
                  className="w-4 h-4 accent-cyan-300 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded bg-gray-950/40 border border-amber-500/20 cursor-pointer">
                <span className="text-amber-300">Gamma-Ray Flare Envelope (White)</span>
                <input
                  type="checkbox"
                  checked={params.showGamma}
                  onChange={(e) => updateParam('showGamma', e.target.checked)}
                  className="w-4 h-4 accent-amber-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded bg-gray-950/40 border border-yellow-500/20 cursor-pointer">
                <span className="text-yellow-300">Radio Frequency Emission (Gold)</span>
                <input
                  type="checkbox"
                  checked={params.showRadio}
                  onChange={(e) => updateParam('showRadio', e.target.checked)}
                  className="w-4 h-4 accent-yellow-400 cursor-pointer"
                />
              </label>
            </div>
          )}

          {/* TAB 5: OVERLAYS & CAMERA */}
          {activeTab === 'overlays' && (
            <div className="space-y-3.5 text-xs font-mono">
              <div className="text-gray-300 font-bold">Educational 3D Overlays:</div>

              <div className="grid grid-cols-2 gap-1.5">
                <label className="flex items-center gap-1.5 p-1.5 rounded bg-gray-950/40 border border-cyan-500/20 cursor-pointer text-[11px]">
                  <input
                    type="checkbox"
                    checked={params.showAxisGeometry}
                    onChange={(e) => updateParam('showAxisGeometry', e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>Spin/Mag Axis</span>
                </label>

                <label className="flex items-center gap-1.5 p-1.5 rounded bg-gray-950/40 border border-cyan-500/20 cursor-pointer text-[11px]">
                  <input
                    type="checkbox"
                    checked={params.showFieldVectors}
                    onChange={(e) => updateParam('showFieldVectors', e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>B-Field Vectors</span>
                </label>

                <label className="flex items-center gap-1.5 p-1.5 rounded bg-gray-950/40 border border-cyan-500/20 cursor-pointer text-[11px]">
                  <input
                    type="checkbox"
                    checked={params.showCurrentSheets}
                    onChange={(e) => updateParam('showCurrentSheets', e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>Current Disk</span>
                </label>

                <label className="flex items-center gap-1.5 p-1.5 rounded bg-gray-950/40 border border-cyan-500/20 cursor-pointer text-[11px]">
                  <input
                    type="checkbox"
                    checked={params.showMagneticHeatmap}
                    onChange={(e) => updateParam('showMagneticHeatmap', e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>B-Heatmap</span>
                </label>
              </div>

              <div>
                <div className="text-gray-300 mb-1 font-bold">Camera View Mode:</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['orbit', 'polar', 'flare_track', 'free_fly'] as CameraMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => updateParam('cameraMode', mode)}
                      className={`py-1 text-[11px] rounded transition cursor-pointer capitalize ${
                        params.cameraMode === mode
                          ? 'bg-cyan-500/30 text-cyan-300 font-bold border border-cyan-500/40'
                          : 'bg-gray-950/60 text-gray-400 hover:text-white'
                      }`}
                    >
                      {mode.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>HDR Bloom Intensity:</span>
                  <span className="text-cyan-400 font-bold">{params.bloomIntensity.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="3.0"
                  step="0.1"
                  value={params.bloomIntensity}
                  onChange={(e) => updateParam('bloomIntensity', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-300 mb-1">
                  <span>Simulation Speed:</span>
                  <span className="text-cyan-400 font-bold">{params.timeScale.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="5.0"
                  step="0.1"
                  value={params.timeScale}
                  onChange={(e) => updateParam('timeScale', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
