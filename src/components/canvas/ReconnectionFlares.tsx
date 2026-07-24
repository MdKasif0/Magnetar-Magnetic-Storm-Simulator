import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ReconnectionSolver } from '../../physics/ReconnectionSolver';
import type { MagnetarParams } from '../../types/magnetar';

interface ReconnectionFlaresProps {
  reconnectionSolver: ReconnectionSolver;
  params: MagnetarParams;
  magAxis: THREE.Vector3;
  flareIntensity: number;
  shockwaveRadius: number;
}

export const ReconnectionFlares: React.FC<ReconnectionFlaresProps> = ({
  reconnectionSolver,
  params,
  magAxis,
  flareIntensity,
  shockwaveRadius,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (params.paused) return;
    reconnectionSolver.update(delta, params, state.clock.elapsedTime, magAxis);
  });

  const reconnections = reconnectionSolver.getActiveReconnections();

  return (
    <group ref={groupRef}>
      {/* Active Magnetic Line Reconnection Snap Points */}
      {reconnections.map((rec) => (
        <group key={rec.id} position={rec.position}>
          {/* Reconnection Core Flash */}
          <mesh>
            <sphereGeometry args={[0.3 * (1.0 - rec.age / rec.maxAge), 16, 16]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={1.0 - rec.age / rec.maxAge}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Expanding Reconnection Shock Wave */}
          <mesh>
            <sphereGeometry args={[Math.max(0.1, rec.radius), 24, 24]} />
            <meshBasicMaterial
              color="#ffaa00"
              wireframe
              transparent
              opacity={(1.0 - rec.age / rec.maxAge) * 0.6}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}

      {/* Giant Magnetar Flare Cataclysmic Shockwave */}
      {flareIntensity > 0.05 && shockwaveRadius > 0 && (
        <group>
          {/* Shockwave Energy Shell */}
          <mesh>
            <sphereGeometry args={[Math.max(0.1, shockwaveRadius), 48, 48]} />
            <meshBasicMaterial
              color={flareIntensity > 0.7 ? '#ffffff' : '#ffaa00'}
              transparent
              opacity={Math.max(0, 0.45 * (1.0 - shockwaveRadius / 55.0))}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Shockwave Plasma Front Grid */}
          <mesh>
            <sphereGeometry args={[Math.max(0.1, shockwaveRadius * 1.01), 36, 36]} />
            <meshBasicMaterial
              color="#ff3300"
              wireframe
              transparent
              opacity={Math.max(0, 0.3 * (1.0 - shockwaveRadius / 55.0))}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
