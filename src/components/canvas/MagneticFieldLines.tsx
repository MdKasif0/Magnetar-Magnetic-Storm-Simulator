import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MagneticFieldSolver } from '../../physics/MagneticFieldSolver';
import type { MagnetarParams } from '../../types/magnetar';

interface MagneticFieldLinesProps {
  fieldSolver: MagneticFieldSolver;
  params: MagnetarParams;
  magAxis: THREE.Vector3;
  flareIntensity: number;
}

const MAX_SEGMENTS = 15000;

export const MagneticFieldLines: React.FC<MagneticFieldLinesProps> = ({
  fieldSolver,
  params,
  magAxis,
  flareIntensity,
}) => {
  const lineGroupRef = useRef<THREE.Group>(null);
  const geomRef = useRef<THREE.BufferGeometry>(null);

  // Pre-allocated Float32Arrays for position and color attributes
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(MAX_SEGMENTS * 2 * 3);
    const col = new Float32Array(MAX_SEGMENTS * 2 * 3);
    return {
      positions: new THREE.Float32BufferAttribute(pos, 3),
      colors: new THREE.Float32BufferAttribute(col, 3),
    };
  }, []);

  useFrame((state) => {
    if (params.paused) return;

    const time = state.clock.elapsedTime;
    const fieldLines = fieldSolver.updateFieldLines(params, magAxis, time);

    if (!geomRef.current) return;

    const posArray = geomRef.current.attributes.position.array as Float32Array;
    const colArray = geomRef.current.attributes.color.array as Float32Array;

    const colorPolar = new THREE.Color('#00ffff');
    const colorEquatorial = new THREE.Color('#9d00ff');
    const colorReconnect = new THREE.Color('#ffaa00');

    let vertexIdx = 0;

    for (let l = 0; l < fieldLines.length; l++) {
      const line = fieldLines[l];
      const pts = line.points;
      if (pts.length < 2) continue;

      const baseColor = line.reconnecting 
        ? colorReconnect 
        : line.isPolar 
          ? colorPolar 
          : colorEquatorial;

      for (let i = 0; i < pts.length - 1; i++) {
        if (vertexIdx >= MAX_SEGMENTS * 2 * 3) break;

        const p1 = pts[i];
        const p2 = pts[i + 1];

        posArray[vertexIdx] = p1.x;
        posArray[vertexIdx + 1] = p1.y;
        posArray[vertexIdx + 2] = p1.z;

        posArray[vertexIdx + 3] = p2.x;
        posArray[vertexIdx + 4] = p2.y;
        posArray[vertexIdx + 5] = p2.z;

        const intensityFactor = Math.min(1.0, (i / pts.length) + flareIntensity);
        const col = baseColor.clone().multiplyScalar(1.0 + intensityFactor * 1.5);

        colArray[vertexIdx] = col.r;
        colArray[vertexIdx + 1] = col.g;
        colArray[vertexIdx + 2] = col.b;

        colArray[vertexIdx + 3] = col.r;
        colArray[vertexIdx + 4] = col.g;
        colArray[vertexIdx + 5] = col.b;

        vertexIdx += 6;
      }
    }

    // Zero out remaining unused vertices
    for (let i = vertexIdx; i < posArray.length; i++) {
      posArray[i] = 0;
      colArray[i] = 0;
    }

    geomRef.current.attributes.position.needsUpdate = true;
    geomRef.current.attributes.color.needsUpdate = true;
    geomRef.current.setDrawRange(0, vertexIdx / 3);
  });

  return (
    <group ref={lineGroupRef}>
      <lineSegments>
        <bufferGeometry ref={geomRef}>
          <primitive object={positions} attach="attributes-position" />
          <primitive object={colors} attach="attributes-color" />
        </bufferGeometry>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.8 + flareIntensity * 0.2}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
};
