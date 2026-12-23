import { settings } from '../settings';

const { horizonY, crowdY, focalLength } = settings.camera;

/** Size of an object at distance z compared to the crowd line. */
export function scaleAt(z) {
  return focalLength / (focalLength + z);
}

export function screenX(x, z) {
  return settings.design.width / 2 + x * scaleAt(z);
}

export function screenY(z) {
  return horizonY + (crowdY - horizonY) * scaleAt(z);
}
