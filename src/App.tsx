import React, { useState, useRef } from 'react';
import type { MagnetarParams, TelemetryData, PresetConfig } from './types/magnetar';
import { DEFAULT_MAGNETAR_PARAMS } from './utils/presets';
import { MagnetarCanvas } from './components/canvas/MagnetarCanvas';
import { HeaderHUD } from './components/ui/HeaderHUD';
import { TelemetryPanel } from './components/ui/TelemetryPanel';
import { ControlDrawer } from './components/ui/ControlDrawer';
import { EducationalModal } from './components/ui/EducationalModal';
import { Zap } from 'lucide-react';

export const App: React.FC = () => {
  const [params, setParams] = useState<MagnetarParams>(DEFAULT_MAGNETAR_PARAMS);
  const [activePresetId, setActivePresetId] = useState<string>('typical');
  const [isEduModalOpen, setIsEduModalOpen] = useState<boolean>(false);

  const [telemetry, setTelemetry] = useState<TelemetryData>({
    fps: 60,
    frameTimeMs: 16.6,
    bFieldGauss: '1.5 × 10¹⁵ G',
    bFieldTesla: '1.5 × 10¹¹ T',
    rotationPeriodSec: 2.5,
    spinFrequencyHz: 0.4,
    activeParticles: 50000,
    plasmaTemperatureK: '8.5 × 10⁷ K',
    magneticEnergyJoules: '3.2 × 10⁴⁰ J',
    flareState: 'QUIET',
    flareEnergyJoules: '0 J',
    reconnectionEventCount: 0,
    jetSpeedC: 0.85,
  });

  const triggerFlareRef = useRef<(() => void) | null>(null);

  const handleSelectPreset = (preset: PresetConfig) => {
    setActivePresetId(preset.id);
    setParams((prev) => ({
      ...prev,
      ...preset.params,
    }));
  };

  const handleTriggerFlare = () => {
    if (triggerFlareRef.current) {
      triggerFlareRef.current();
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#020308] select-none">
      {/* 3D R3F Canvas Viewport */}
      <MagnetarCanvas
        params={params}
        onUpdateTelemetry={setTelemetry}
        triggerFlareRef={triggerFlareRef}
      />

      {/* Top Sci-Fi Header HUD */}
      <HeaderHUD
        params={params}
        setParams={setParams}
        onSelectPreset={handleSelectPreset}
        onTriggerFlare={handleTriggerFlare}
        onOpenEduModal={() => setIsEduModalOpen(true)}
        activePresetId={activePresetId}
      />

      {/* Hide telemetry & drawer when in Cinematic Record Mode for screen capture */}
      {!params.cinematicMode && (
        <>
          {/* Left Astrophysics Live Telemetry Panel */}
          <TelemetryPanel telemetry={telemetry} />

          {/* Right Tabbed Control Panel */}
          <ControlDrawer
            params={params}
            setParams={setParams}
            onTriggerFlare={handleTriggerFlare}
          />
        </>
      )}

      {/* Cinematic Recording Watermark Overlay */}
      {params.cinematicMode && (
        <div className="absolute bottom-6 left-6 z-20 glass-panel px-4 py-2.5 rounded-xl border border-cyan-500/30 animate-pulse-glow">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold tracking-widest text-white uppercase">
              MAGNETAR <span className="text-cyan-400">// 4K VISUALIZATION</span>
            </span>
          </div>
          <p className="text-[10px] font-mono text-gray-400 mt-0.5">
            B = {telemetry.bFieldGauss} | {telemetry.activeParticles.toLocaleString()} Particles | Relativistic Jet {telemetry.jetSpeedC}c
          </p>
        </div>
      )}

      {/* Educational Information Modal */}
      <EducationalModal
        isOpen={isEduModalOpen}
        onClose={() => setIsEduModalOpen(false)}
      />
    </div>
  );
};

export default App;
