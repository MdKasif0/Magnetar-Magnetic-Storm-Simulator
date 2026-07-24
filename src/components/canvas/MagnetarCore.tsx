import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MagnetarParams } from '../../types/magnetar';

interface MagnetarCoreProps {
  params: MagnetarParams;
  spinAxis: THREE.Vector3;
  magAxis: THREE.Vector3;
  flareIntensity: number;
}

export const MagnetarCore: React.FC<MagnetarCoreProps> = ({
  params,
  spinAxis,
  magAxis,
  flareIntensity,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  // Advanced Shader Material for Magnetar Stellar Surface
  const customShader = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRadius: { value: params.radius },
        uSpinAxis: { value: spinAxis },
        uMagAxis: { value: magAxis },
        uBField: { value: params.magneticFieldStrength },
        uFlareIntensity: { value: flareIntensity },
        uShowHeatmap: { value: params.showMagneticHeatmap ? 1.0 : 0.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec2 vUv;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uRadius;
        uniform vec3 uSpinAxis;
        uniform vec3 uMagAxis;
        uniform float uBField;
        uniform float uFlareIntensity;
        uniform float uShowHeatmap;

        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec2 vUv;

        // Simplex 3D Noise function
        vec4 permute(vec4 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
        vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

        float snoise(vec3 v) {
          const vec2 C = vec2(1.0/6.0, 1.0/3.0);
          const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

          vec3 i  = floor(v + dot(v, C.yyy));
          vec3 x0 = v - i + dot(i, C.xxx);

          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min(g.xyz, l.zxy);
          vec3 i2 = max(g.xyz, l.zxy);

          vec3 x1 = x0 - i1 + 1.0 * C.xxx;
          vec3 x2 = x0 - i2 + 2.0 * C.xxx;
          vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;

          i = mod(i, 289.0);
          vec4 p = permute(permute(permute(
                    i.z + vec4(0.0, i1.z, i2.z, 1.0))
                  + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                  + i.x + vec4(0.0, i1.x, i2.x, 1.0));

          float n_ = 0.142857142857;
          vec3 ns = n_ * D.wyz - D.xzx;

          vec4 j = p - 49.0 * floor(p * ns.z);

          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_);

          vec4 x = x_ *ns.x + ns.yyyy;
          vec4 y = y_ *ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);

          vec4 b0 = vec4(x.xy, y.xy);
          vec4 b1 = vec4(x.zw, y.zw);

          vec4 s0 = floor(b0)*2.0 + 1.0;
          vec4 s1 = floor(b1)*2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));

          vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
          vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;

          vec3 p0 = vec3(a0.xy, h.x);
          vec3 p1 = vec3(a0.zw, h.y);
          vec3 p2 = vec3(a1.xy, h.z);
          vec3 p3 = vec3(a1.zw, h.w);

          vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
          p0 *= norm.x;
          p1 *= norm.y;
          p2 *= norm.z;
          p3 *= norm.w;

          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
        }

        void main() {
          vec3 normPos = normalize(vPosition);

          // Polar cap alignment with magnetic axis
          float polarDot = abs(dot(normPos, normalize(uMagAxis)));
          float polarGlow = pow(polarDot, 5.0);

          // Multi-frequency surface turbulence
          float n1 = snoise(normPos * 5.0 + vec3(0.0, 0.0, uTime * 0.4));
          float n2 = snoise(normPos * 12.0 - vec3(uTime * 0.6, 0.0, 0.0));
          float crack = smoothstep(0.35, 0.75, n1 + n2 * 0.3);

          // Stellar iron core colors
          vec3 coreDark = vec3(0.02, 0.05, 0.16); // Deep Obsidian
          vec3 coreThermal = vec3(0.1, 0.5, 1.0) * (1.2 + crack * 2.5); // Electric Blue Lava
          vec3 polarCapColor = vec3(1.0, 1.0, 1.0) * polarGlow * 4.5; // Brilliant White Caps
          vec3 flareGlowColor = vec3(1.0, 0.6, 0.1) * uFlareIntensity * 5.0; // Amber Flare Flash

          vec3 finalColor = mix(coreDark, coreThermal, crack);
          finalColor += polarCapColor;
          finalColor += flareGlowColor;

          // Rim Fresnel Lighting Effect
          float fresnel = pow(1.0 - max(0.0, dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.0);
          finalColor += vec3(0.0, 0.8, 1.0) * fresnel * 1.5;

          // Heatmap Overlay option
          if (uShowHeatmap > 0.5) {
            float bIntensity = (polarDot * 0.7 + crack * 0.3) * (uBField / 20.0);
            vec3 heatmap = mix(vec3(0.0, 0.2, 1.0), vec3(1.0, 0.1, 0.0), clamp(bIntensity, 0.0, 1.0));
            finalColor = mix(finalColor, heatmap, 0.75);
          }

          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
    });
  }, [params.radius]);

  useFrame((_state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value += delta * params.timeScale;
      shaderRef.current.uniforms.uSpinAxis.value.copy(spinAxis);
      shaderRef.current.uniforms.uMagAxis.value.copy(magAxis);
      shaderRef.current.uniforms.uBField.value = params.magneticFieldStrength;
      shaderRef.current.uniforms.uFlareIntensity.value = flareIntensity;
      shaderRef.current.uniforms.uShowHeatmap.value = params.showMagneticHeatmap ? 1.0 : 0.0;
    }

    if (meshRef.current && !params.paused) {
      const angle = (delta * params.timeScale * (Math.PI * 2)) / Math.max(0.05, params.rotationPeriod);
      meshRef.current.rotateOnAxis(spinAxis, angle);
    }
  });

  return (
    <group>
      {/* Dense Neutron Star Core */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[params.radius, 64, 64]} />
        <primitive object={customShader} ref={shaderRef} attach="material" />
      </mesh>

      {/* Atmospheric Thermal Glow Shell */}
      <mesh>
        <sphereGeometry args={[params.radius * 1.04, 32, 32]} />
        <meshBasicMaterial
          color={flareIntensity > 0.3 ? '#ffaa00' : '#00e1ff'}
          transparent
          opacity={0.35 + flareIntensity * 0.5}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer Magnetospheric Refraction Halo */}
      <mesh>
        <sphereGeometry args={[params.radius * 1.15, 32, 32]} />
        <meshBasicMaterial
          color="#9d00ff"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};
