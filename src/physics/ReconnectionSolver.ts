import * as THREE from 'three';
import type { MagnetarParams } from '../types/magnetar';

export interface ReconnectionPoint {
  id: number;
  position: THREE.Vector3;
  energy: number;
  radius: number;
  maxRadius: number;
  age: number;
  maxAge: number;
}

export class ReconnectionSolver {
  private activeReconnections: ReconnectionPoint[] = [];
  private nextId: number = 0;
  private stressAccumulator: number = 0;

  public update(delta: number, params: MagnetarParams, _time: number, magAxis: THREE.Vector3): ReconnectionPoint[] {
    const { twistFactor, reconnectionProbability, radius, autoFlaresEnabled } = params;

    // Accumulate stress based on magnetic twist helicity
    this.stressAccumulator += delta * twistFactor * 0.5;

    // Trigger spontaneous reconnection events when stress accumulates
    if (autoFlaresEnabled && this.stressAccumulator > 1.5 && Math.random() < reconnectionProbability * 0.1) {
      this.triggerReconnectionEvent(radius, magAxis);
      this.stressAccumulator = 0;
    }

    // Update active reconnection expansion & decay
    const dt = delta * params.timeScale;
    for (let i = this.activeReconnections.length - 1; i >= 0; i--) {
      const rec = this.activeReconnections[i];
      rec.age += dt;
      // Expanding shockwave radius
      rec.radius = (rec.age / rec.maxAge) * rec.maxRadius;

      if (rec.age >= rec.maxAge) {
        this.activeReconnections.splice(i, 1);
      }
    }

    return this.activeReconnections;
  }

  public triggerReconnectionEvent(stellarRadius: number, magAxis: THREE.Vector3) {
    // Generate reconnection point in upper magnetosphere or equatorial current sheet
    const phi = Math.random() * Math.PI * 2;
    const distance = stellarRadius * (1.8 + Math.random() * 3.5);

    // Perpendicular plane to magnetic axis (equatorial current sheet)
    const u = new THREE.Vector3(1, 0, 0);
    if (Math.abs(magAxis.x) > 0.9) u.set(0, 1, 0);
    const v = new THREE.Vector3().crossVectors(magAxis, u).normalize();
    const uPrime = new THREE.Vector3().crossVectors(v, magAxis).normalize();

    const position = uPrime.multiplyScalar(Math.cos(phi) * distance)
      .add(v.multiplyScalar(Math.sin(phi) * distance))
      .add(magAxis.clone().multiplyScalar((Math.random() - 0.5) * 1.5));

    this.activeReconnections.push({
      id: this.nextId++,
      position,
      energy: 1.0 + Math.random() * 2.0,
      radius: 0.1,
      maxRadius: 3.5 + Math.random() * 2.5,
      age: 0,
      maxAge: 1.2 + Math.random() * 0.8,
    });
  }

  public getActiveReconnections(): ReconnectionPoint[] {
    return this.activeReconnections;
  }
}
