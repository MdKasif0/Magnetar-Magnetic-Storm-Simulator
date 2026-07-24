import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MagnetarParams } from '../../types/magnetar';

interface VolumetricRadiationProps {
  params: MagnetarParams;
  magAxis: THREE.Vector3;
  flareIntensity: number;
}

export const VolumetricRadiation: React.FC<VolumetricRadiationProps> = ({
  params,
  magAxis,
  flareIntensity,
}) => {
  const diskRef = useRef<THREE.Mesh>(null);
  const { radius, showSynchrotron, showCurvature, showXRay, showGamma, showRadio } = params;

  useFrame((_state, delta) => {
    if (diskRef.current && !params.paused) {
      diskRef.current.rotation.z += delta * 0.5 * params.timeScale;
    }
  });

  return (
    <group>
      {/* 1. Equatorial Plasma Accretion Current Disk */}
      <mesh ref={diskRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 1.3, radius * 5.5, 64]} />
        <meshBasicMaterial
          color="#9d00ff"
          transparent
          opacity={0.25 + flareIntensity * 0.3}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 2. Gravitational Lensing Halo Ring */}
      <mesh>
        <torusGeometry args={[radius * 1.8, 0.08, 16, 64]} />
        <meshBasicMaterial
          color="#00e1ff"
          transparent
          opacity={0.35 + flareIntensity * 0.4}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 3. Synchrotron Emission Layer (Relativistic electron gyro-motion halo) */}
      {showSynchrotron && (
        <mesh>
          <sphereGeometry args={[radius * 2.8, 32, 32]} />
          <meshBasicMaterial
            color="#00aaff"
            transparent
            opacity={0.15 + flareIntensity * 0.25}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* 4. Curvature Radiation Layer (Field line curvature emission) */}
      {showCurvature && (
        <mesh>
          <sphereGeometry args={[radius * 4.5, 32, 32]} />
          <meshBasicMaterial
            color="#d900ff"
            transparent
            opacity={0.10 + flareIntensity * 0.15}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* 5. X-Ray Emission Beams at Polar Caps */}
      {showXRay && (
        <group>
          <mesh position={magAxis.clone().multiplyScalar(radius * 1.05)}>
            <sphereGeometry args={[radius * 0.85, 24, 24]} />
            <meshBasicMaterial
              color="#00f0ff"
              transparent
              opacity={0.5 + flareIntensity * 0.45}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          <mesh position={magAxis.clone().multiplyScalar(-radius * 1.05)}>
            <sphereGeometry args={[radius * 0.85, 24, 24]} />
            <meshBasicMaterial
              color="#00f0ff"
              transparent
              opacity={0.5 + flareIntensity * 0.45}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      )}

      {/* 6. Gamma-Ray Emission Shell (Cataclysmic flare energy envelope) */}
      {showGamma && (
        <mesh>
          <sphereGeometry args={[radius * 1.8, 32, 32]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.25 + flareIntensity * 0.6}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* 7. Radio Radiation Envelope (Soft outer magnetosphere glow) */}
      {showRadio && (
        <mesh>
          <sphereGeometry args={[radius * 7.0, 32, 32]} />
          <meshBasicMaterial
            color="#ffaa00"
            transparent
            opacity={0.08}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  );
};
