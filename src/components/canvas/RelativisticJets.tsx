import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MagnetarParams } from '../../types/magnetar';

interface RelativisticJetsProps {
  params: MagnetarParams;
  magAxis: THREE.Vector3;
  flareIntensity: number;
}

export const RelativisticJets: React.FC<RelativisticJetsProps> = ({
  params,
  magAxis,
  flareIntensity,
}) => {
  const northJetRef = useRef<THREE.Mesh>(null);
  const southJetRef = useRef<THREE.Mesh>(null);
  const northCoreRef = useRef<THREE.Mesh>(null);
  const southCoreRef = useRef<THREE.Mesh>(null);
  const jetShaderRef = useRef<THREE.ShaderMaterial>(null);

  // Custom Volumetric Cone Shader for Relativistic Polar Jets
  const jetMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBrightness: { value: params.jetBrightness },
        uVelocity: { value: params.jetVelocity },
        uFlareIntensity: { value: flareIntensity },
      },
      vertexShader: `
        varying vec3 vPosition;
        varying vec2 vUv;

        void main() {
          vPosition = position;
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBrightness;
        uniform float uVelocity;
        uniform float uFlareIntensity;

        varying vec3 vPosition;
        varying vec2 vUv;

        void main() {
          float dist = vUv.y;
          
          // Core brightness gradient (intense white at base, fading violet at tip)
          float baseGlow = pow(1.0 - dist, 1.6);
          
          // Relativistic flow pulse waves traveling outwards
          float pulse = sin(dist * 35.0 - uTime * (20.0 + uVelocity * 15.0)) * 0.5 + 0.5;

          vec3 colorBase = vec3(0.0, 0.8, 1.0); // Electric Cyan
          vec3 colorTip = vec3(0.7, 0.0, 1.0);  // Deep Violet
          vec3 colorCore = vec3(1.0, 1.0, 1.0); // Relativistic Beam Center

          vec3 finalColor = mix(colorBase, colorTip, dist);
          finalColor = mix(finalColor, colorCore, baseGlow * 0.8);

          if (uFlareIntensity > 0.1) {
            finalColor += vec3(1.0, 0.7, 0.2) * uFlareIntensity * 4.0;
          }

          float alpha = baseGlow * (0.65 + pulse * 0.35) * uBrightness;
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, [params.jetBrightness, params.jetVelocity, flareIntensity]);

  useFrame((_state, delta) => {
    if (jetShaderRef.current) {
      jetShaderRef.current.uniforms.uTime.value += delta * params.timeScale;
      jetShaderRef.current.uniforms.uBrightness.value = params.jetBrightness;
      jetShaderRef.current.uniforms.uVelocity.value = params.jetVelocity;
      jetShaderRef.current.uniforms.uFlareIntensity.value = flareIntensity;
    }

    // Orient north and south jet cones along magnetic axis
    const up = new THREE.Vector3(0, 1, 0);

    if (northJetRef.current) {
      const qNorth = new THREE.Quaternion().setFromUnitVectors(up, magAxis);
      northJetRef.current.quaternion.copy(qNorth);
      northJetRef.current.position.copy(magAxis.clone().multiplyScalar(params.radius * 0.95));
    }

    if (southJetRef.current) {
      const southMagAxis = magAxis.clone().negate();
      const qSouth = new THREE.Quaternion().setFromUnitVectors(up, southMagAxis);
      southJetRef.current.quaternion.copy(qSouth);
      southJetRef.current.position.copy(southMagAxis.multiplyScalar(params.radius * 0.95));
    }

    if (northCoreRef.current) {
      northCoreRef.current.quaternion.copy(northJetRef.current!.quaternion);
      northCoreRef.current.position.copy(northJetRef.current!.position);
    }

    if (southCoreRef.current) {
      southCoreRef.current.quaternion.copy(southJetRef.current!.quaternion);
      southCoreRef.current.position.copy(southJetRef.current!.position);
    }
  });

  return (
    <group>
      {/* North Polar Outer Jet Cone */}
      <mesh ref={northJetRef}>
        <cylinderGeometry args={[3.2 / params.jetCollimation, 0.2, 24.0, 32, 1, true]} />
        <primitive object={jetMaterial} ref={jetShaderRef} attach="material" />
      </mesh>

      {/* North Relativistic Beam Core */}
      <mesh ref={northCoreRef}>
        <cylinderGeometry args={[0.5 / params.jetCollimation, 0.1, 26.0, 16, 1, true]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.8 + flareIntensity * 0.2}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* South Polar Outer Jet Cone */}
      <mesh ref={southJetRef}>
        <cylinderGeometry args={[3.2 / params.jetCollimation, 0.2, 24.0, 32, 1, true]} />
        <primitive object={jetMaterial} attach="material" />
      </mesh>

      {/* South Relativistic Beam Core */}
      <mesh ref={southCoreRef}>
        <cylinderGeometry args={[0.5 / params.jetCollimation, 0.1, 26.0, 16, 1, true]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.8 + flareIntensity * 0.2}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};
