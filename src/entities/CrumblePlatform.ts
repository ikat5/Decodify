import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import { sfx } from '@/core/sfx';
import type { GameScene } from '@/scenes/GameScene';

export interface CrumbleOptions {
  /** How long it holds after the player lands, ms. */
  holdMs?: number;
  /** How long it stays gone before it reforms, ms. */
  respawnMs?: number;
  /** Draw as cracked ice. */
  ice?: boolean;
}

/**
 * A cracked 2-tile ledge. Stand on it and it shudders, then drops away, then
 * reforms a little later. Its top sits flush with the top of its tile, so
 * `x` is the left tile and `y` the row, like a pair of solid tiles.
 */
export class CrumblePlatform extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private phase: 'solid' | 'shaking' | 'gone' = 'solid';
  private readonly homeY: number;
  private readonly holdMs: number;
  private readonly respawnMs: number;

  constructor(scene: GameScene, x: number, y: number, options: CrumbleOptions = {}) {
    // Spec x/y are the centre of the left tile; the art spans two tiles.
    super(scene, x + 16, y - 6, options.ice ? TEX.crumbleIce : TEX.crumble);
    this.homeY = this.y;
    this.holdMs = options.holdMs ?? 500;
    this.respawnMs = options.respawnMs ?? 2200;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.platforms);

    // Same order as MovingPlatform: join the group first, then configure.
    scene.groups.platforms.add(this);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(64, 18);
    this.body.setOffset(0, 1);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.phase === 'solid' && this.hasRider()) this.shake();
  }

  private hasRider(): boolean {
    const player = (this.scene as GameScene).player;
    if (!player || player.dead) return false;
    const body = player.body;
    return (
      body.blocked.down &&
      Math.abs(body.bottom - this.body.top) <= 6 &&
      body.right > this.body.left &&
      body.left < this.body.right
    );
  }

  private shake(): void {
    this.phase = 'shaking';
    this.setTint(0xff9f8a);
    // Wobble the angle, not the position, so the rider is not jostled.
    // One wobble is 120 ms (60 out, 60 back), so this lasts about `holdMs`.
    this.scene.tweens.add({
      targets: this,
      angle: { from: -2.5, to: 2.5 },
      duration: 60,
      yoyo: true,
      repeat: Math.max(1, Math.round(this.holdMs / 120) - 1),
      onComplete: () => this.fall(),
    });
  }

  private fall(): void {
    this.phase = 'gone';
    this.body.enable = false;
    this.setAngle(0);
    sfx(this.scene, 'crumble');
    this.scene.tweens.add({
      targets: this,
      y: this.homeY + 60,
      alpha: 0,
      duration: 320,
      ease: 'Quad.easeIn',
    });
    this.scene.time.delayedCall(this.respawnMs, () => this.reform());
  }

  private reform(): void {
    if (!this.scene) return;
    this.clearTint();
    this.y = this.homeY;
    this.body.reset(this.x, this.y);
    this.body.enable = true;
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 250,
      onComplete: () => {
        this.phase = 'solid';
      },
    });
  }
}
