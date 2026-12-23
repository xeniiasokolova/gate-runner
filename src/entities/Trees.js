import { settings } from '../settings';
import { Actor } from './Actor';

// A tree that passed this line is behind the camera.
const BEHIND_CAMERA_Z = -600;

/** Trees along the road. They are reused: a passed tree reappears far ahead. */
export class Trees {
  items = [];

  constructor(sprites, layers) {
    const { treeCount, halfWidth } = settings.road;
    for (let i = 0; i < treeCount; i++) {
      const texture = sprites.trees[Math.floor(Math.random() * sprites.trees.length)];
      const actor = new Actor(texture, sprites.shadow, layers, 1.3);
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (halfWidth + 110 + Math.random() ** 2 * 1300);
      const z = (i / treeCount) * settings.camera.drawDistance;
      this.items.push({ actor, x, z, scale: 0.9 + Math.random() * 0.5 });
    }
  }

  update(distance) {
    for (const tree of this.items) {
      tree.z -= distance;
      if (tree.z < BEHIND_CAMERA_Z) tree.z += settings.camera.drawDistance - BEHIND_CAMERA_Z;
      tree.actor.place(tree.x, tree.z, { scale: tree.scale });
    }
  }
}
