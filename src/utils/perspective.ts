import { config } from '../config';

const { horizonY, crowdY, focalLength } = config.camera;

/** Size of an object at distance z compared to the crowd line. */
export function scaleAt(z: number): number {
  return focalLength / (focalLength + z);
}

export function screenX(x: number, z: number): number {
  return config.design.width / 2 + x * scaleAt(z);
}

export function screenY(z: number): number {
  return horizonY + (crowdY - horizonY) * scaleAt(z);
}
