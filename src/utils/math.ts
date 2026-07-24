import * as THREE from 'three';
import type { FieldTopologyMode } from '../types/magnetar';

/**
 * Calculates the magnetic field vector B(r, t) at position r for a magnetar.
 */
export function calculateMagneticField(
  pos: THREE.Vector3,
  magAxis: THREE.Vector3,
  B0: number,
  R: number,
  twist: number,
  topology: FieldTopologyMode,
  time: number,
  target: THREE.Vector3
): THREE.Vector3 {
  const r = pos.length();
  
  // Guard against division by zero inside core
  if (r < 0.001) {
    target.copy(magAxis).multiplyScalar(B0);
    return target;
  }

  const rHat = pos.clone().normalize();
  
  // 1. Dipole Field Component: B_dipole = (B0 * R^3 / r^3) * [ 3 * (m_hat . r_hat) * r_hat - m_hat ]
  const cosTheta = magAxis.dot(rHat);
  const factor = (B0 * Math.pow(R, 3)) / Math.pow(Math.max(r, R * 0.8), 3);

  const bDipole = rHat.clone().multiplyScalar(3 * cosTheta).sub(magAxis).multiplyScalar(factor);

  target.copy(bDipole);

  // 2. Quadrupole Component addition
  if (topology === 'QUADRUPOLE' || topology === 'MULTIPOLE') {
    const qFactor = factor * (R / r) * 0.5;
    // Quadrupole contribution aligned along theta
    const quadContribution = new THREE.Vector3(
      rHat.x * (3 * cosTheta * cosTheta - 1),
      rHat.y * (3 * cosTheta * cosTheta - 1) + 2 * cosTheta * magAxis.y,
      rHat.z * (3 * cosTheta * cosTheta - 1)
    ).multiplyScalar(qFactor);

    target.add(quadContribution);
  }

  // 3. Complex Multipole Harmonics (higher multipole order)
  if (topology === 'MULTIPOLE') {
    const mFactor = factor * Math.pow(R / r, 2) * 0.3;
    const wave = Math.sin(pos.x * 0.5 + pos.z * 0.5 + time * 2.0);
    const multiContrib = new THREE.Vector3(
      Math.cos(pos.y * 0.8 + time) * wave,
      Math.sin(pos.x * 0.8 + time) * wave,
      Math.cos(pos.z * 0.8 + time) * wave
    ).multiplyScalar(mFactor);

    target.add(multiContrib);
  }

  // 4. Helical Twist (Magnetic Helicity / Current Sheet perturbation)
  if (twist > 0.001) {
    // B_twist = alpha * (r_hat x B)
    const bTwist = new THREE.Vector3().crossVectors(rHat, target).multiplyScalar(twist * (R / Math.max(r, R)));
    target.add(bTwist);
  }

  return target;
}

/**
 * 4th-Order Runge-Kutta (RK4) integrator for field line tracing.
 */
export function traceFieldLineRK4(
  startPos: THREE.Vector3,
  magAxis: THREE.Vector3,
  B0: number,
  R: number,
  twist: number,
  topology: FieldTopologyMode,
  time: number,
  stepSize: number,
  maxSteps: number,
  direction: 1 | -1 = 1
): THREE.Vector3[] {
  const points: THREE.Vector3[] = [startPos.clone()];
  const current = startPos.clone();
  
  const tempB = new THREE.Vector3();
  const k1 = new THREE.Vector3();
  const k2 = new THREE.Vector3();
  const k3 = new THREE.Vector3();
  const k4 = new THREE.Vector3();
  const tempPos = new THREE.Vector3();

  for (let i = 0; i < maxSteps; i++) {
    const r = current.length();
    // Stop if field line re-enters star core or reaches outer boundary limit
    if (r < R * 0.95 || r > 25.0) {
      break;
    }

    // k1
    calculateMagneticField(current, magAxis, B0, R, twist, topology, time, tempB);
    if (tempB.lengthSq() < 1e-8) break;
    k1.copy(tempB).normalize().multiplyScalar(stepSize * direction);

    // k2
    tempPos.copy(current).addScaledVector(k1, 0.5);
    calculateMagneticField(tempPos, magAxis, B0, R, twist, topology, time, tempB);
    k2.copy(tempB).normalize().multiplyScalar(stepSize * direction);

    // k3
    tempPos.copy(current).addScaledVector(k2, 0.5);
    calculateMagneticField(tempPos, magAxis, B0, R, twist, topology, time, tempB);
    k3.copy(tempB).normalize().multiplyScalar(stepSize * direction);

    // k4
    tempPos.copy(current).add(k3);
    calculateMagneticField(tempPos, magAxis, B0, R, twist, topology, time, tempB);
    k4.copy(tempB).normalize().multiplyScalar(stepSize * direction);

    // RK4 weighted step: current = current + (k1 + 2*k2 + 2*k3 + k4) / 6
    const step = k1.addScaledVector(k2, 2).addScaledVector(k3, 2).add(k4).divideScalar(6);
    current.add(step);
    points.push(current.clone());
  }

  return points;
}

/**
 * Format scientific notation metrics for telemetry UI display.
 */
export function formatGauss(valTimes14: number): string {
  const g = valTimes14 * 1e14;
  return g.toExponential(2).replace('e+', ' × 10¹⁴ G');
}

export function formatTesla(valTimes14Gauss: number): string {
  const t = valTimes14Gauss * 1e10;
  return t.toExponential(2).replace('e+', ' × 10¹⁰ T');
}

export function formatJoules(_valTimes14Gauss: number, twist: number): string {
  const mantissa = (2.5 + twist * 1.2).toFixed(1);
  return `${mantissa} × 10⁴⁰ J`;
}

export function formatTemperature(bField: number, activity: number): string {
  const temp = (5.0 + bField * 0.2 + activity * 2.0) * 1e7;
  return `${(temp / 1e7).toFixed(1)} × 10⁷ K`;
}
