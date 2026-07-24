import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { MagnetarParams } from '../../types/magnetar';
import { calculateMagneticField } from '../../utils/math';

interface EducationalOverlaysProps {
  params: MagnetarParams;
  spinAxis: THREE.Vector3;
  magAxis: THREE.Vector3;
}

export const EducationalOverlays: React.FC<EducationalOverlaysProps> = ({
  params,
  spinAxis,
  magAxis,
}) => {
  const {
    radius,
    showAxisGeometry,
    showFieldVectors,
    showReconnectionZones,
    showCurrentSheets,
  } = params;

  // 3D Vector field grid for showFieldVectors
  const vectorGrid = useMemo(() => {
    if (!showFieldVectors) return [];

    const vectors: { start: THREE.Vector3; dir: THREE.Vector3; length: number }[] = [];
    const step = 4.5;
    const tempB = new THREE.Vector3();

    for (let x = -10; x <= 10; x += step) {
      for (let y = -10; y <= 10; y += step) {
        for (let z = -10; z <= 10; z += step) {
          const pos = new THREE.Vector3(x, y, z);
          if (pos.length() < radius * 1.5 || pos.length() > 14.0) continue;

          calculateMagneticField(
            pos,
            magAxis,
            params.magneticFieldStrength,
            radius,
            params.twistFactor,
            params.topologyMode,
            0,
            tempB
          );

          const mag = tempB.length();
          if (mag > 0.01) {
            vectors.push({
              start: pos.clone(),
              dir: tempB.clone().normalize(),
              length: Math.min(2.0, mag * 0.1),
            });
          }
        }
      }
    }
    return vectors;
  }, [showFieldVectors, magAxis, params.magneticFieldStrength, radius, params.twistFactor, params.topologyMode]);

  return (
    <group>
      {/* 1. Spin Axis & Magnetic Dipole Axis Lines */}
      {showAxisGeometry && (
        <group>
          {/* Stellar Spin Axis (Cyan Line) */}
          <primitive
            object={
              new THREE.ArrowHelper(
                spinAxis,
                spinAxis.clone().multiplyScalar(-radius * 3.5),
                radius * 7.0,
                0x00ffff,
                0.8,
                0.5
              )
            }
          />

          {/* Magnetic Axis (Gold Line) */}
          <primitive
            object={
              new THREE.ArrowHelper(
                magAxis,
                magAxis.clone().multiplyScalar(-radius * 3.8),
                radius * 7.6,
                0xffaa00,
                0.9,
                0.6
              )
            }
          />
        </group>
      )}

      {/* 2. Magnetic Field Vector Grid Arrows */}
      {showFieldVectors &&
        vectorGrid.map((v, i) => (
          <primitive
            key={i}
            object={new THREE.ArrowHelper(v.dir, v.start, v.length, 0x00d2ff, 0.3, 0.2)}
          />
        ))}

      {/* 3. Equatorial Current Sheet Plane */}
      {showCurrentSheets && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.5, radius * 6.5, 64]} />
          <meshBasicMaterial
            color="#ff0055"
            wireframe
            transparent
            opacity={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* 4. Reconnection Potential Zones */}
      {showReconnectionZones && (
        <group>
          <mesh position={magAxis.clone().multiplyScalar(radius * 2.2)}>
            <torusGeometry args={[radius * 1.2, 0.05, 16, 32]} />
            <meshBasicMaterial color="#ffaa00" wireframe transparent opacity={0.6} />
          </mesh>

          <mesh position={magAxis.clone().multiplyScalar(-radius * 2.2)}>
            <torusGeometry args={[radius * 1.2, 0.05, 16, 32]} />
            <meshBasicMaterial color="#ffaa00" wireframe transparent opacity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
};
