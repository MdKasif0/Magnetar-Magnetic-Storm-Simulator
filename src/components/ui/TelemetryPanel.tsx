import React from 'react';
import { Activity, Cpu } from 'lucide-react';
import type { TelemetryData } from '../../types/magnetar';

interface TelemetryPanelProps {
  telemetry: TelemetryData;
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({ telemetry }) => {
  const getFlareBadgeColor = (state: string) => {
    switch (state) {
      case 'QUIET':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'ENERGY_BUILDUP':
      case 'INSTABILITY':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse';
      case 'RECONNECTION':
      case 'ERUPTION':
      case 'SHOCKWAVE':
        return 'bg-red-500/30 text-red-200 border-red-500/60 animate-pulse text-glow-flare';
      case 'RECOVERY':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      default:
        return 'bg-gray-800 text-gray-300';
    }
  };

  return (
    <div className="absolute top-20 left-4 z-10 w-72 glass-panel p-3.5 rounded-xl space-y-3 pointer-events-auto">
      {/* Header Badge */}
      <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
        <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 font-bold tracking-wide">
          <Activity className="w-4 h-4 text-cyan-400" />
          <span>ASTROPHYSICS TELEMETRY</span>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-mono text-gray-400">
          <Cpu className="w-3 h-3 text-emerald-400" />
          <span>{telemetry.fps} FPS</span>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        {/* Magnetic Field B-Strength */}
        <div className="bg-cyan-950/40 border border-cyan-500/20 p-2 rounded-lg">
          <div className="text-[10px] text-cyan-400/70 uppercase">Magnetic Field (B)</div>
          <div className="text-sm font-bold text-cyan-300 mt-0.5">{telemetry.bFieldGauss}</div>
          <div className="text-[10px] text-gray-400">{telemetry.bFieldTesla}</div>
        </div>

        {/* Rotation Period & Spin Freq */}
        <div className="bg-cyan-950/40 border border-cyan-500/20 p-2 rounded-lg">
          <div className="text-[10px] text-cyan-400/70 uppercase">Spin Frequency</div>
          <div className="text-sm font-bold text-cyan-300 mt-0.5">{telemetry.spinFrequencyHz} Hz</div>
          <div className="text-[10px] text-gray-400">{telemetry.rotationPeriodSec}s Period</div>
        </div>

        {/* Plasma Temperature */}
        <div className="bg-purple-950/40 border border-purple-500/20 p-2 rounded-lg">
          <div className="text-[10px] text-purple-400/70 uppercase">Plasma Temp</div>
          <div className="text-sm font-bold text-purple-300 mt-0.5">{telemetry.plasmaTemperatureK}</div>
          <div className="text-[10px] text-gray-400">{telemetry.activeParticles.toLocaleString()} Particles</div>
        </div>

        {/* Relativistic Jet Velocity */}
        <div className="bg-purple-950/40 border border-purple-500/20 p-2 rounded-lg">
          <div className="text-[10px] text-purple-400/70 uppercase">Relativistic Jet</div>
          <div className="text-sm font-bold text-purple-300 mt-0.5">{telemetry.jetSpeedC} c</div>
          <div className="text-[10px] text-gray-400">Polar Collimation</div>
        </div>
      </div>

      {/* Magnetic Energy & Flare Status */}
      <div className="space-y-2 pt-1 border-t border-cyan-500/10 text-xs font-mono">
        <div className="flex items-center justify-between text-gray-300">
          <span className="text-gray-400">Magnetic Helicity Energy:</span>
          <span className="font-bold text-cyan-300">{telemetry.magneticEnergyJoules}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-400">Flare Lifecycle:</span>
          <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${getFlareBadgeColor(telemetry.flareState)}`}>
            {telemetry.flareState}
          </span>
        </div>

        {telemetry.flareState !== 'QUIET' && (
          <div className="flex items-center justify-between bg-amber-950/40 border border-amber-500/30 p-2 rounded-lg text-amber-300">
            <span className="text-[11px]">Flare Energy Released:</span>
            <span className="font-bold">{telemetry.flareEnergyJoules}</span>
          </div>
        )}
      </div>
    </div>
  );
};
