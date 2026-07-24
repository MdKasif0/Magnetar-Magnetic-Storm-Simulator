import React from 'react';
import { 
  Zap, 
  Play, 
  Pause, 
  Maximize2, 
  BookOpen, 
  Flame,
  Video
} from 'lucide-react';
import type { MagnetarParams, PresetConfig } from '../../types/magnetar';
import { PRESETS } from '../../utils/presets';

interface HeaderHUDProps {
  params: MagnetarParams;
  setParams: React.Dispatch<React.SetStateAction<MagnetarParams>>;
  onSelectPreset: (preset: PresetConfig) => void;
  onTriggerFlare: () => void;
  onOpenEduModal: () => void;
  activePresetId: string;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  params,
  setParams,
  onSelectPreset,
  onTriggerFlare,
  onOpenEduModal,
  activePresetId,
}) => {
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const toggleCinematic = () => {
    setParams((prev) => ({
      ...prev,
      cinematicMode: !prev.cinematicMode,
      showAxisGeometry: prev.cinematicMode ? true : false,
      showFieldVectors: false,
    }));
  };

  return (
    <header className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-4 pointer-events-none">
      {/* Title & Organization Header */}
      <div className="flex items-center gap-3 glass-panel px-4 py-2.5 rounded-xl pointer-events-auto">
        <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
          <Zap className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold tracking-wider text-white uppercase font-mono">
              MAGNETAR <span className="text-cyan-400 font-normal">// STORM SIMULATOR</span>
            </h1>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              4K SIM
            </span>
          </div>
          <p className="text-[11px] text-gray-400">Ultra-Strong Magnetic Field & Relativistic Plasma Dynamics</p>
        </div>
      </div>

      {/* Center Controls & Presets */}
      <div className="flex items-center gap-2 glass-panel p-1.5 rounded-xl pointer-events-auto">
        <select
          value={activePresetId}
          onChange={(e) => {
            const found = PRESETS.find((p) => p.id === e.target.value);
            if (found) onSelectPreset(found);
          }}
          className="bg-gray-900/80 text-cyan-300 text-xs font-mono px-3 py-1.5 rounded-lg border border-cyan-500/30 focus:outline-none focus:border-cyan-400 cursor-pointer"
        >
          {PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              Preset: {preset.name}
            </option>
          ))}
        </select>

        {/* Trigger Flare Button */}
        <button
          onClick={onTriggerFlare}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono font-medium transition cursor-pointer text-glow-flare"
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Giant Flare</span>
        </button>

        {/* Cinematic Record Mode Toggle Button */}
        <button
          onClick={toggleCinematic}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-medium transition cursor-pointer ${
            params.cinematicMode
              ? 'bg-red-500/30 text-red-200 border-red-500/60 animate-pulse text-glow-flare'
              : 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border-indigo-500/40'
          }`}
          title="Toggle Clean Screen Recording Mode"
        >
          <Video className="w-3.5 h-3.5" />
          <span>{params.cinematicMode ? 'Exit Record Mode' : 'Cinematic Record Mode'}</span>
        </button>

        {/* Play / Pause Toggle */}
        <button
          onClick={() => setParams((prev) => ({ ...prev, paused: !prev.paused }))}
          className={`p-1.5 rounded-lg border text-xs font-mono transition cursor-pointer ${
            params.paused
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
          }`}
          title={params.paused ? 'Resume Simulation' : 'Pause Simulation'}
        >
          {params.paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </button>
      </div>

      {/* Right Quick Action Icons */}
      <div className="flex items-center gap-2 glass-panel p-1.5 rounded-xl pointer-events-auto">
        <button
          onClick={onOpenEduModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-mono transition cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Astrophysics Guide</span>
        </button>

        <button
          onClick={toggleFullScreen}
          className="p-1.5 rounded-lg bg-gray-800/60 hover:bg-gray-700/80 text-gray-300 border border-gray-700 text-xs transition cursor-pointer"
          title="Fullscreen Mode"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
