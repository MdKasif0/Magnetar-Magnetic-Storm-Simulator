import React from 'react';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import type { MagnetarParams } from '../../types/magnetar';

interface PostEffectsProps {
  params: MagnetarParams;
  flareIntensity: number;
}

export const PostEffects: React.FC<PostEffectsProps> = ({ params, flareIntensity }) => {
  const bloomLum = Math.max(0.1, 0.4 - flareIntensity * 0.3);
  const bloomInt = (params.bloomIntensity || 1.2) * (1.0 + flareIntensity * 1.5);

  return (
    <EffectComposer>
      <Bloom
        luminanceThreshold={bloomLum}
        luminanceSmoothing={0.9}
        intensity={bloomInt}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.2} darkness={0.8} />
    </EffectComposer>
  );
};
