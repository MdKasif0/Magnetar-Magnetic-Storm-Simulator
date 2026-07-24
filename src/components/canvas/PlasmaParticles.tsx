import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PlasmaEngine } from '../../physics/PlasmaEngine';
import type { MagnetarParams } from '../../types/magnetar';

interface PlasmaParticlesProps {
  plasmaEngine: PlasmaEngine;
  params: MagnetarParams;
  magAxis: THREE.Vector3;
  spinAxis: THREE.Vector3;
  flareIntensity: number;
}

export const PlasmaParticles: React.FC<PlasmaParticlesProps> = ({
  plasmaEngine,
  params,
  magAxis,
  spinAxis,
  flareIntensity,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const geomRef = useRef<THREE.BufferGeometry>(null);

  // Circular glow particle texture created on canvas
  const particleTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.3, 'rgba(157, 0, 255, 0.8)');
    grad.addColorStop(0.7, 'rgba(0, 210, 255, 0.3)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  const particleData = plasmaEngine.getParticleData();

  // Create Float32BufferAttributes for positions and colors
  const { positionBuffer, colorBuffer } = useMemo(() => {
    const pos = new Float32Array(particleData.positions.length);
    const col = new Float32Array(particleData.positions.length);
    return {
      positionBuffer: new THREE.Float32BufferAttribute(pos, 3),
      colorBuffer: new THREE.Float32BufferAttribute(col, 3),
    };
  }, [particleData.positions.length]);

  useFrame((state, delta) => {
    if (params.paused) return;

    plasmaEngine.update(delta, params, magAxis, spinAxis, state.clock.elapsedTime, flareIntensity > 0.3);

    const data = plasmaEngine.getParticleData();
    const positions = geomRef.current?.attributes.position;
    const colors = geomRef.current?.attributes.color;

    if (positions && colors) {
      const posArray = positions.array as Float32Array;
      const colArray = colors.array as Float32Array;

      const colorViolet = new THREE.Color('#9d00ff');
      const colorGold = new THREE.Color('#ffaa00');
      const colorWhite = new THREE.Color('#ffffff');

      for (let i = 0; i < data.count; i++) {
        const idx3 = i * 3;
        posArray[idx3] = data.positions[idx3];
        posArray[idx3 + 1] = data.positions[idx3 + 1];
        posArray[idx3 + 2] = data.positions[idx3 + 2];

        const energy = data.energies[i];
        let c = colorViolet.clone();
        if (energy > 0.8) {
          c.lerp(colorWhite, (energy - 0.8) * 5.0);
        } else if (energy > 0.4) {
          c.lerp(colorGold, (energy - 0.4) * 2.5);
        }

        if (flareIntensity > 0.2) {
          c.lerp(colorWhite, flareIntensity);
        }

        colArray[idx3] = c.r;
        colArray[idx3 + 1] = c.g;
        colArray[idx3 + 2] = c.b;
      }

      positions.needsUpdate = true;
      colors.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry ref={geomRef}>
        <primitive object={positionBuffer} attach="attributes-position" />
        <primitive object={colorBuffer} attach="attributes-color" />
      </bufferGeometry>
      <pointsMaterial
        size={0.45}
        vertexColors
        map={particleTexture}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
