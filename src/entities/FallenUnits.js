const FALL_TIME = 0.7;
const FALL_SPEED_X = 260;

/** Defeated units are thrown up and aside, so the losses stand out from the crowd. */
export class FallenUnits {
  items = [];

  add(unit) {
    const side = (unit.phase < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.6);
    unit.startFall();
    this.items.push({ unit, age: 0, side });
  }

  update(dt, distance) {
    this.items = this.items.filter((item) => {
      const { unit, side } = item;
      item.age += dt;
      const progress = item.age / FALL_TIME;
      if (progress >= 1) {
        unit.actor.destroy();
        return false;
      }
      unit.z = Math.max(-500, unit.z - distance);
      unit.x += side * FALL_SPEED_X * dt;
      unit.fall(progress, side);
      return true;
    });
  }
}
