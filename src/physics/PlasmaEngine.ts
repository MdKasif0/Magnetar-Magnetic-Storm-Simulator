import * as THREE from 'three';
import type { MagnetarParams } from '../types/magnetar';
import { calculateMagneticField } from '../utils/math';

export class PlasmaEngine {
  private particleCount: number = 50000;
  private positions: Float32Array;
  private velocities: Float32Array;
  private energies: Float32Array; // 0.0 to 1.0 energy spectrum
  private charges: Float32Array;  // +1.0 or -1.0
  private lifetimes: Float32Array;

  constructor(count: number = 50000) {
    this.particleCount = count;
    this.positions = new Float32Array(count * 3);
    this.velocities = new Float32Array(count * 3);
    this.energies = new Float32Array(count);
    this.charges = new Float32Array(count);
    this.lifetimes = new Float32Array(count);

    this.initParticles();
  }

  /**
   * Resizes buffer array if particle count changes.
   */
  public resize(count: number) {
    if (this.particleCount === count) return;
    this.particleCount = count;
    this.positions = new Float32Array(count * 3);
    this.velocities = new Float32Array(count * 3);
    this.energies = new Float32Array(count);
    this.charges = new Float32Array(count);
    this.lifetimes = new Float32Array(count);

    this.initParticles();
  }

  private initParticles() {
    for (let i = 0; i < this.particleCount; i++) {
      this.resetParticle(i, true);
    }
  }

  private resetParticle(i: number, randomDist: boolean = false) {
    const idx3 = i * 3;

    // Random spherical coordinates near magnetar surface or magnetosphere
    const radius = randomDist ? 2.0 + Math.pow(Math.random(), 2) * 12.0 : 2.0 + Math.random() * 0.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    this.positions[idx3] = radius * Math.sin(phi) * Math.cos(theta);
    this.positions[idx3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    this.positions[idx3 + 2] = radius * Math.cos(phi);

    // Initial velocity
    this.velocities[idx3] = (Math.random() - 0.5) * 2.0;
    this.velocities[idx3 + 1] = (Math.random() - 0.5) * 2.0;
    this.velocities[idx3 + 2] = (Math.random() - 0.5) * 2.0;

    this.energies[i] = Math.random();
    this.charges[i] = Math.random() > 0.5 ? 1.0 : -1.0;
    this.lifetimes[i] = Math.random() * 5.0;
  }

  /**
   * Physics frame update step.
   */
  public update(
    delta: number,
    params: MagnetarParams,
    magAxis: THREE.Vector3,
    _spinAxis: THREE.Vector3,
    time: number,
    isFlareActive: boolean
  ) {
    const { radius, magneticFieldStrength, twistFactor, topologyMode, lorentzForceStrength, jetVelocity } = params;

    const bVec = new THREE.Vector3();
    const pos = new THREE.Vector3();
    const vel = new THREE.Vector3();
    const force = new THREE.Vector3();
    const vCrossB = new THREE.Vector3();

    const dt = delta * params.timeScale;

    for (let i = 0; i < this.particleCount; i++) {
      const idx3 = i * 3;

      pos.set(this.positions[idx3], this.positions[idx3 + 1], this.positions[idx3 + 2]);
      vel.set(this.velocities[idx3], this.velocities[idx3 + 1], this.velocities[idx3 + 2]);

      const r = pos.length();

      // Check boundary limits
      if (r < radius * 0.9 || r > 28.0 || this.lifetimes[i] <= 0) {
        this.resetParticle(i);
        continue;
      }

      this.lifetimes[i] -= dt;

      // Calculate B-field at particle position
      calculateMagneticField(pos, magAxis, magneticFieldStrength, radius, twistFactor, topologyMode, time, bVec);
      const bMag = bVec.length();

      if (bMag > 1e-5) {
        const bHat = bVec.clone().normalize();

        // 1. Parallel guiding center motion along B field line
        const vParallelMag = vel.dot(bHat);
        const vParallel = bHat.clone().multiplyScalar(vParallelMag);

        // 2. Relativistic Lorentz force: F = q * (v x B) * strength
        vCrossB.crossVectors(vel, bVec).multiplyScalar(this.charges[i] * lorentzForceStrength * 0.05);

        // 3. Mirror force near magnetic poles (grad B drift)
        const dotMag = Math.abs(pos.clone().normalize().dot(magAxis));
        if (dotMag > 0.8 && r < radius * 2.5) {
          // Magnetic mirror effect repels particles along bHat
          const mirrorForce = bHat.clone().multiplyScalar(-vParallelMag * 1.5);
          force.add(mirrorForce);
        }

        // 4. Polar Cap Jet Acceleration
        if (dotMag > 0.88 && r > radius * 1.2) {
          const jetDirection = pos.dot(magAxis) > 0 ? magAxis : magAxis.clone().negate();
          const jetAcceleration = jetDirection.clone().multiplyScalar(jetVelocity * 20.0 * (isFlareActive ? 3.0 : 1.0));
          force.add(jetAcceleration);
          this.energies[i] = Math.min(1.0, this.energies[i] + dt * 2.0);
        }

        force.add(vCrossB);

        // Velocity damping to keep particles bound in magnetosphere
        vel.addScaledVector(force, dt);
        vel.multiplyScalar(0.98);

        // Blend velocity with B-field direction to simulate plasma stream confinement
        vel.lerp(vParallel.add(bHat.multiplyScalar(2.0)), 0.15);
      }

      // Reconnection or Flare impulse energy boost
      if (isFlareActive && Math.random() < 0.05) {
        const impulse = new THREE.Vector3(
          (Math.random() - 0.5) * 15.0,
          (Math.random() - 0.5) * 15.0,
          (Math.random() - 0.5) * 15.0
        );
        vel.add(impulse);
        this.energies[i] = 1.0;
      }

      // Update position
      pos.addScaledVector(vel, dt);

      this.positions[idx3] = pos.x;
      this.positions[idx3 + 1] = pos.y;
      this.positions[idx3 + 2] = pos.z;

      this.velocities[idx3] = vel.x;
      this.velocities[idx3 + 1] = vel.y;
      this.velocities[idx3 + 2] = vel.z;
    }
  }

  public getParticleData() {
    return {
      positions: this.positions,
      velocities: this.velocities,
      energies: this.energies,
      count: this.particleCount,
    };
  }
}
