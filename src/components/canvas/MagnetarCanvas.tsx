import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';

import type { MagnetarParams, TelemetryData, FlareState } from '../../types/magnetar';
import { MagneticFieldSolver } from '../../physics/MagneticFieldSolver';
import { PlasmaEngine } from '../../physics/PlasmaEngine';
import { ReconnectionSolver } from '../../physics/ReconnectionSolver';
import { FlareGenerator } from '../../physics/FlareGenerator';

import { MagnetarCore } from './MagnetarCore';
import { MagneticFieldLines } from './MagneticFieldLines';
import { PlasmaParticles } from './PlasmaParticles';
import { RelativisticJets } from './RelativisticJets';
import { VolumetricRadiation } from './VolumetricRadiation';
import { ReconnectionFlares } from './ReconnectionFlares';
import { EducationalOverlays } from './EducationalOverlays';
import { DeepSpaceBackground } from './DeepSpaceBackground';

import { formatGauss, formatTesla, formatJoules, formatTemperature } from '../../utils/math';

interface MagnetarCanvasProps {
  params: MagnetarParams;
  onUpdateTelemetry: (data: TelemetryData) => void;
  triggerFlareRef: React.MutableRefObject<(() => void) | null>;
}

// Inner Scene Manager handling the frame loop & physics solvers
const SimulationScene: React.FC<{
  params: MagnetarParams;
  onUpdateTelemetry: (data: TelemetryData) => void;
  triggerFlareRef: React.MutableRefObject<(() => void) | null>;
}> = ({ params, onUpdateTelemetry, triggerFlareRef }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);

  // Instantiated physics solvers
  const fieldSolver = useMemo(() => new MagneticFieldSolver(), []);
  const plasmaEngine = useMemo(() => new PlasmaEngine(params.particleCount), []);
  const reconnectionSolver = useMemo(() => new ReconnectionSolver(), []);
  const flareGenerator = useMemo(() => new FlareGenerator(), []);

  // Sync flare trigger ref for UI button
  useEffect(() => {
    triggerFlareRef.current = () => {
      flareGenerator.triggerGiantFlare();
    };
  }, [flareGenerator, triggerFlareRef]);

  // Adjust plasma particle buffer size when particleCount changes
  useEffect(() => {
    plasmaEngine.resize(params.particleCount);
  }, [params.particleCount, plasmaEngine]);

  const [flareInfo, setFlareInfo] = useState<{
    state: FlareState;
    intensity: number;
    shockwaveRadius: number;
    flareEnergyJoules: string;
  }>({
    state: 'QUIET',
    intensity: 0,
    shockwaveRadius: 0,
    flareEnergyJoules: '0 J',
  });

  // Calculate Spin Axis & Magnetic Axis vectors based on tilt angle
  const { spinAxis, magAxis } = useMemo(() => {
    const sAxis = new THREE.Vector3(0, 1, 0); // Y-axis rotation
    const tiltRad = (params.magneticTilt * Math.PI) / 180;
    
    const mAxis = new THREE.Vector3(
      Math.sin(tiltRad),
      Math.cos(tiltRad),
      0
    ).normalize();

    return { spinAxis: sAxis, magAxis: mAxis };
  }, [params.magneticTilt]);

  // Frame Rate & Telemetry throttled update counter
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const lastTelemetryTimeRef = useRef(0);
  const fpsRef = useRef(60);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const now = performance.now();

    // 1. Frame Rate Counter
    frameCountRef.current++;
    if (now - lastTimeRef.current >= 500) {
      fpsRef.current = Math.round((frameCountRef.current * 1000) / (now - lastTimeRef.current));
      frameCountRef.current = 0;
      lastTimeRef.current = now;
    }

    if (params.paused) return;

    // Rotate magnetic axis around spin axis as neutron star rotates
    const rotationAngle = (time * Math.PI * 2) / Math.max(0.05, params.rotationPeriod);
    const currentMagAxis = magAxis.clone().applyAxisAngle(spinAxis, rotationAngle);

    // 2. Update Flare Generator Lifecycle
    const currentFlare = flareGenerator.update(delta, params);
    
    // Throttled UI telemetry update every 100ms (avoids per-frame React state thrashing)
    if (now - lastTelemetryTimeRef.current >= 100) {
      lastTelemetryTimeRef.current = now;
      setFlareInfo(currentFlare);

      onUpdateTelemetry({
        fps: fpsRef.current,
        frameTimeMs: parseFloat((delta * 1000).toFixed(1)),
        bFieldGauss: formatGauss(params.magneticFieldStrength),
        bFieldTesla: formatTesla(params.magneticFieldStrength),
        rotationPeriodSec: params.rotationPeriod,
        spinFrequencyHz: parseFloat((1.0 / params.rotationPeriod).toFixed(2)),
        activeParticles: params.particleCount,
        plasmaTemperatureK: formatTemperature(params.magneticFieldStrength, currentFlare.intensity),
        magneticEnergyJoules: formatJoules(params.magneticFieldStrength, params.twistFactor),
        flareState: currentFlare.state,
        flareEnergyJoules: currentFlare.flareEnergyJoules,
        reconnectionEventCount: reconnectionSolver.getActiveReconnections().length,
        jetSpeedC: parseFloat((params.jetVelocity * (1.0 + currentFlare.intensity * 0.15)).toFixed(2)),
      });
    }

    // 3. Camera Tracking modes
    if (controlsRef.current) {
      if (params.cameraMode === 'polar') {
        const polarTarget = currentMagAxis.clone().multiplyScalar(params.radius * 4.0);
        controlsRef.current.target.lerp(polarTarget, 0.05);
      } else if (params.cameraMode === 'flare_track') {
        const recs = reconnectionSolver.getActiveReconnections();
        if (recs.length > 0) {
          controlsRef.current.target.lerp(recs[0].position, 0.08);
        }
      } else {
        controlsRef.current.target.lerp(new THREE.Vector3(0, 0, 0), 0.05);
      }
    }
  });

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        autoRotate={params.cameraMode === 'orbit' || params.cinematicMode}
        autoRotateSpeed={0.8}
        enableDamping
        dampingFactor={0.05}
        minDistance={3.5}
        maxDistance={45.0}
      />

      <DeepSpaceBackground />

      <ambientLight intensity={0.25} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#00e1ff" />
      <pointLight position={[-10, -10, -10]} intensity={1.0} color="#9d00ff" />

      <MagnetarCore
        params={params}
        spinAxis={spinAxis}
        magAxis={magAxis}
        flareIntensity={flareInfo.intensity}
      />

      <MagneticFieldLines
        fieldSolver={fieldSolver}
        params={params}
        magAxis={magAxis}
        flareIntensity={flareInfo.intensity}
      />

      <PlasmaParticles
        plasmaEngine={plasmaEngine}
        params={params}
        magAxis={magAxis}
        spinAxis={spinAxis}
        flareIntensity={flareInfo.intensity}
      />

      <RelativisticJets
        params={params}
        magAxis={magAxis}
        flareIntensity={flareInfo.intensity}
      />

      <VolumetricRadiation
        params={params}
        magAxis={magAxis}
        flareIntensity={flareInfo.intensity}
      />

      <ReconnectionFlares
        reconnectionSolver={reconnectionSolver}
        params={params}
        magAxis={magAxis}
        flareIntensity={flareInfo.intensity}
        shockwaveRadius={flareInfo.shockwaveRadius}
      />

      <EducationalOverlays
        params={params}
        spinAxis={spinAxis}
        magAxis={magAxis}
      />
    </>
  );
};

export const MagnetarCanvas: React.FC<MagnetarCanvasProps> = ({
  params,
  onUpdateTelemetry,
  triggerFlareRef,
}) => {
  return (
    <div className="w-full h-full relative bg-[#020308]">
      <Canvas
        camera={{ position: [0, 6, 22], fov: 45, near: 0.1, far: 500 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <SimulationScene
          params={params}
          onUpdateTelemetry={onUpdateTelemetry}
          triggerFlareRef={triggerFlareRef}
        />
      </Canvas>
    </div>
  );
};
