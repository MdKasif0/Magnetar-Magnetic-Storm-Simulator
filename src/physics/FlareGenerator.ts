import type { FlareState, MagnetarParams } from '../types/magnetar';

export class FlareGenerator {
  private currentState: FlareState = 'QUIET';
  private stateTimer: number = 0;
  private stateDuration: number = 0;
  private flareIntensity: number = 0; // 0.0 to 1.0
  private shockwaveRadius: number = 0;

  public triggerGiantFlare() {
    if (this.currentState !== 'QUIET') return;
    this.transitionTo('ENERGY_BUILDUP', 1.5);
  }

  public update(delta: number, params: MagnetarParams): {
    state: FlareState;
    intensity: number;
    shockwaveRadius: number;
    flareEnergyJoules: string;
  } {
    const dt = delta * params.timeScale;

    // Spontaneous trigger based on params.flareFrequency
    if (this.currentState === 'QUIET' && params.autoFlaresEnabled) {
      if (Math.random() < params.flareFrequency * 0.001) {
        this.triggerGiantFlare();
      }
    }

    if (this.currentState !== 'QUIET') {
      this.stateTimer += dt;
      const progress = Math.min(1.0, this.stateTimer / this.stateDuration);

      switch (this.currentState) {
        case 'ENERGY_BUILDUP':
          this.flareIntensity = progress * 0.4;
          if (progress >= 1.0) this.transitionTo('INSTABILITY', 1.0);
          break;

        case 'INSTABILITY':
          this.flareIntensity = 0.4 + Math.sin(this.stateTimer * 20.0) * 0.2;
          if (progress >= 1.0) this.transitionTo('RECONNECTION', 0.5);
          break;

        case 'RECONNECTION':
          this.flareIntensity = 0.8 + progress * 0.2;
          if (progress >= 1.0) this.transitionTo('ERUPTION', 1.2);
          break;

        case 'ERUPTION':
          this.flareIntensity = 1.0;
          this.shockwaveRadius = progress * 20.0;
          if (progress >= 1.0) this.transitionTo('SHOCKWAVE', 2.0);
          break;

        case 'SHOCKWAVE':
          this.flareIntensity = 1.0 - progress * 0.5;
          this.shockwaveRadius = 20.0 + progress * 25.0;
          if (progress >= 1.0) this.transitionTo('RECOVERY', 3.0);
          break;

        case 'RECOVERY':
          this.flareIntensity = 0.5 * (1.0 - progress);
          this.shockwaveRadius = 45.0 + progress * 10.0;
          if (progress >= 1.0) this.transitionTo('QUIET', 0);
          break;
      }
    } else {
      this.flareIntensity = 0;
      this.shockwaveRadius = 0;
    }

    const energyVal = this.flareIntensity * 4.5;
    const flareEnergyJoules = this.flareIntensity > 0 
      ? `${energyVal.toFixed(1)} × 10⁴¹ J` 
      : '0 J';

    return {
      state: this.currentState,
      intensity: this.flareIntensity,
      shockwaveRadius: this.shockwaveRadius,
      flareEnergyJoules,
    };
  }

  private transitionTo(newState: FlareState, duration: number) {
    this.currentState = newState;
    this.stateTimer = 0;
    this.stateDuration = duration;
  }

  public getState(): FlareState {
    return this.currentState;
  }
}
