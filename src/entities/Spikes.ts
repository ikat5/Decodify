import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/** Spikes. Overlapping them kills the player. `ceiling` spikes are icicles that hang down. */
export class Spikes extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  constructor(scene: GameScene, x: number, y: number, ceiling = false) {
    super(scene, x, y, ceiling ? TEX.icicle : TEX.spike);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.hazards);

    // Only the sharp half hurts; standing next to spikes is safe.
    this.body.setSize(28, ceiling ? 14 : 15);
    this.body.setOffset(2, ceiling ? 3 : 15);
    scene.groups.hazards.add(this);
  }
}
