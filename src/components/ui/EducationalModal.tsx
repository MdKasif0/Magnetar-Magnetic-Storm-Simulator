import React from 'react';
import { X, Atom, Zap, Flame, Sparkles } from 'lucide-react';

interface EducationalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EducationalModal: React.FC<EducationalModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md pointer-events-auto">
      <div className="relative w-full max-w-3xl glass-panel p-6 rounded-2xl space-y-5 max-h-[85vh] overflow-y-auto border-cyan-500/30">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-gray-900/80 text-gray-400 hover:text-white transition cursor-pointer border border-gray-700"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Title */}
        <div className="flex items-center gap-3 border-b border-cyan-500/20 pb-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
            <Atom className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-mono text-white tracking-wide">
              ASTROPHYSICS OF MAGNETARS
            </h2>
            <p className="text-xs text-cyan-400">
              The Most Extreme Magnetic Environments in the Universe
            </p>
          </div>
        </div>

        {/* Educational Content Sections */}
        <div className="space-y-4 text-xs font-mono text-gray-300 leading-relaxed">
          {/* Section 1 */}
          <div className="bg-gray-950/60 p-4 rounded-xl border border-cyan-500/20 space-y-1.5">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>1. What is a Magnetar?</span>
            </div>
            <p>
              A magnetar is an ultra-dense neutron star—the collapsed remnant of a massive star—possessing an extra-ordinary magnetic field strength exceeding <strong className="text-cyan-300">10¹⁴ to 10¹⁵ Gauss</strong> (over 100 million times stronger than any human-made magnet, and a trillion times stronger than Earth’s magnetic field).
            </p>
          </div>

          {/* Section 2 */}
          <div className="bg-gray-950/60 p-4 rounded-xl border border-purple-500/20 space-y-1.5">
            <div className="flex items-center gap-2 text-purple-300 font-bold text-sm">
              <Atom className="w-4 h-4 text-purple-400" />
              <span>2. Twisting Magnetosphere & Helicity</span>
            </div>
            <p>
              As the solid iron crust of the neutron star fractures under intense magnetic stress, electric currents are pumped into the surrounding magnetosphere. This creates twisted magnetic field loops (<em className="text-purple-300">magnetic helicity</em>), trapping dense clouds of relativistic electron-positron (e⁺e⁻) pair plasma along dipole and multipole field lines.
            </p>
          </div>

          {/* Section 3 */}
          <div className="bg-gray-950/60 p-4 rounded-xl border border-amber-500/20 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>3. Magnetic Reconnection & Giant Flares</span>
            </div>
            <p>
              When twisted field lines build excessive stress, current sheets buckle in catastrophic <strong className="text-amber-300">Magnetic Reconnection</strong> events. Oppositely directed field lines snap, release stored magnetic energy of up to <strong className="text-amber-300">10⁴¹ Joules</strong> in seconds, and trigger Giant Magnetar Flares that emit bright X-ray and Gamma-ray shockwaves across interstellar space.
            </p>
          </div>

          {/* Section 4 */}
          <div className="bg-gray-950/60 p-4 rounded-xl border border-cyan-500/20 space-y-1.5">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>4. Relativistic Jets & Emission Spectrum</span>
            </div>
            <p>
              Charged particles trapped in polar magnetic cap regions accelerate near the speed of light (<em className="text-cyan-300">v ≈ 0.85 - 0.99c</em>) under Lorentz forces, forming collimated relativistic jets. Radiation is emitted across Synchrotron, Curvature, Thermal X-ray, and Gamma-ray bands.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2 border-t border-cyan-500/20">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold transition cursor-pointer"
          >
            Return to Simulator
          </button>
        </div>
      </div>
    </div>
  );
};
