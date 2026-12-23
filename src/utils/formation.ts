const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** Sunflower pattern: evenly fills a circle for any number of units. */
export function formationSlot(index: number, spacing: number): { x: number; z: number } {
  const radius = spacing * Math.sqrt(index);
  return {
    x: Math.cos(index * GOLDEN_ANGLE) * radius,
    z: Math.sin(index * GOLDEN_ANGLE) * radius,
  };
}

export function formationRadius(count: number, spacing: number): number {
  return spacing * Math.sqrt(count);
}
