import React, { useMemo } from 'react';
import * as THREE from 'three';

export const DeepSpaceBackground: React.FC = () => {
  // Generate multi-colored 3D deep space starfield
  const starData = useMemo(() => {
    const count = 5000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const colorWhite = new THREE.Color('#ffffff');
    const colorCyan = new THREE.Color('#77e0ff');
    const colorViolet = new THREE.Color('#c084fc');
    const colorGold = new THREE.Color('#fcd34d');

    for (let i = 0; i < count; i++) {
      const idx3 = i * 3;
      const radius = 80 + Math.pow(Math.random(), 1.5) * 250;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[idx3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[idx3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[idx3 + 2] = radius * Math.cos(phi);

      const r = Math.random();
      const col = r > 0.8 ? colorCyan : r > 0.6 ? colorViolet : r > 0.4 ? colorGold : colorWhite;

      colors[idx3] = col.r;
      colors[idx3 + 1] = col.g;
      colors[idx3 + 2] = col.b;

      sizes[i] = 0.8 + Math.random() * 2.2;
    }

    return {
      positions: new THREE.Float32BufferAttribute(positions, 3),
      colors: new THREE.Float32BufferAttribute(colors, 3),
      sizes: new THREE.Float32BufferAttribute(sizes, 1),
    };
  }, []);

  // Volumetric Cosmic Dust Nebula Shader
  const nebulaMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPosition;
        
        // Simple 3D noise helper
        float hash(float n) { return fract(sin(n) * 43758.5453123); }
        float noise(vec3 x) {
          vec3 p = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          float n = p.x + p.y * 57.0 + 113.0 * p.z;
          return mix(mix(mix(hash(n+0.0), hash(n+1.0),f.x),
                         mix(hash(n+57.0), hash(n+58.0),f.x),f.y),
                     mix(mix(hash(n+113.0), hash(n+114.0),f.x),
                         mix(hash(n+170.0), hash(n+171.0),f.x),f.y),f.z);
        }

        void main() {
          vec3 dir = normalize(vWorldPosition);
          float n = noise(dir * 3.5);
          float n2 = noise(dir * 7.0 + vec3(1.2));
          
          vec3 col1 = vec3(0.02, 0.05, 0.18); // Indigo cosmic background
          vec3 col2 = vec3(0.12, 0.02, 0.25); // Violet plasma dust
          vec3 col3 = vec3(0.01, 0.12, 0.22); // Cyan ambient gas

          vec3 finalCol = mix(col1, col2, n);
          finalCol = mix(finalCol, col3, n2 * 0.5);

          gl_FragColor = vec4(finalCol, 1.0);
        }
      `,
      side: THREE.BackSide,
    });
  }, []);

  return (
    <group>
      {/* Dynamic Starfield */}
      <points>
        <bufferGeometry>
          <primitive object={starData.positions} attach="attributes-position" />
          <primitive object={starData.colors} attach="attributes-color" />
        </bufferGeometry>
        <pointsMaterial
          size={1.5}
          vertexColors
          transparent
          opacity={0.85}
          sizeAttenuation
        />
      </points>

      {/* Deep Space Cosmic Dust Background Shell */}
      <mesh scale={[350, 350, 350]}>
        <sphereGeometry args={[1, 32, 32]} />
        <primitive object={nebulaMaterial} attach="material" />
      </mesh>
    </group>
  );
};
