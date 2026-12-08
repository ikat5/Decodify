import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A lava tile. Like spikes, overlapping it kills the player; it has no
 * collision, so anything that walks onto it sinks in.
 *
 * `surface` tiles (nothing lava above them) glow and throw the odd ember.
 */
export class Lava extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  constructor(scene: GameScene, x: number, y: number, surface: boolean) {
    super(scene, x, y, surface ? TEX.lavaTop : TEX.lava);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.hazards);

    // The bright crust is the top 8 px; the deadly part starts just below it.
    this.body.setSize(32, surface ? 20 : 32);
    this.body.setOffset(0, surface ? 12 : 0);
    scene.groups.hazards.add(this);

    if (!surface) return;

    const column = Math.floor(x / 32);
    scene.tweens.add({
      targets: this,
      alpha: 0.82,
      duration: 650 + (column % 5) * 90,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Embers on every third column: enough to read as "hot" without the cost.
    if (column % 3 !== 0) return;
    scene.add
      .particles(x, y - 6, TEX.particle, {
        frequency: 520 + (column % 4) * 140,
        lifespan: 900,
        speedX: { min: -12, max: 12 },
        speedY: { min: -70, max: -30 },
        scale: { start: 0.55, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xffd25e, 0xff8a2a, 0xff4d1f],
      })
      .setDepth(DEPTH.effects);
  }
}
