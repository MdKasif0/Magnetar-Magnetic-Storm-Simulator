import * as THREE from 'three';
import type { MagnetarParams } from '../types/magnetar';
import { calculateMagneticField, traceFieldLineRK4 } from '../utils/math';

export interface FieldLineData {
  id: number;
  points: THREE.Vector3[];
  intensity: number; // Avg field strength along line
  seedPoint: THREE.Vector3;
  isPolar: boolean;
  reconnecting: boolean;
}

export class MagneticFieldSolver {
  private fieldLines: FieldLineData[] = [];
  private seedPoints: THREE.Vector3[] = [];

  constructor() {
    this.generateSeedPoints(120);
  }

  /**
   * Generates uniform spherical seed points on neutron star surface.
   */
  private generateSeedPoints(count: number) {
    this.seedPoints = [];
    // Fibonacci sphere distribution for isotropic coverage
    const phi = Math.PI * (3 - Math.sqrt(5)); // Golden ratio angle

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2; // y goes from 1 to -1
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = phi * i;

      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;

      this.seedPoints.push(new THREE.Vector3(x, y, z));
    }
  }

  /**
   * Recalculates field lines across magnetosphere.
   */
  public updateFieldLines(
    params: MagnetarParams,
    magAxis: THREE.Vector3,
    time: number,
    reconnectingIds: Set<number> = new Set()
  ): FieldLineData[] {
    const { radius, magneticFieldStrength, twistFactor, topologyMode, quality } = params;

    // Adjust seed count based on quality setting
    let lineCount = 80;
    if (quality === 'low') lineCount = 40;
    else if (quality === 'high') lineCount = 120;
    else if (quality === 'ultra') lineCount = 180;

    if (this.seedPoints.length < lineCount) {
      this.generateSeedPoints(lineCount);
    }

    const newFieldLines: FieldLineData[] = [];
    const stepSize = 0.25;
    const maxSteps = quality === 'low' ? 35 : quality === 'ultra' ? 80 : 50;

    const tempB = new THREE.Vector3();

    for (let i = 0; i < lineCount; i++) {
      const seedNorm = this.seedPoints[i];
      const startPos = seedNorm.clone().multiplyScalar(radius);

      // Check if near polar cap
      const dotMag = Math.abs(seedNorm.dot(magAxis));
      const isPolar = dotMag > 0.75;

      const points = traceFieldLineRK4(
        startPos,
        magAxis,
        magneticFieldStrength,
        radius,
        twistFactor,
        topologyMode,
        time,
        stepSize,
        maxSteps,
        1
      );

      // Compute average intensity along field line
      let totalIntensity = 0;
      for (let p = 0; p < points.length; p += 3) {
        calculateMagneticField(
          points[p],
          magAxis,
          magneticFieldStrength,
          radius,
          twistFactor,
          topologyMode,
          time,
          tempB
        );
        totalIntensity += tempB.length();
      }
      const avgIntensity = points.length > 0 ? totalIntensity / (points.length / 3) : 0;

      newFieldLines.push({
        id: i,
        points,
        intensity: avgIntensity,
        seedPoint: startPos,
        isPolar,
        reconnecting: reconnectingIds.has(i),
      });
    }

    this.fieldLines = newFieldLines;
    return this.fieldLines;
  }

  public getFieldLines(): FieldLineData[] {
    return this.fieldLines;
  }
}
