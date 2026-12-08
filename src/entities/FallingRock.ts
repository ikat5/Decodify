import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import { sfx } from '@/core/sfx';
import type { GameScene } from '@/scenes/GameScene';

export interface FallingRockOptions {
  /**
   * Drop on a rhythm: ms of hanging still between drops. Omit to drop only
   * when the player comes within `range` instead.
   */
  period?: number;
  /** First-drop offset for rhythm rocks, ms. Stagger a row of rocks with it. */
  delay?: number;
  /** Trigger distance for proximity rocks, in tiles. */
  range?: number;
  /** Draw as a giant icicle. */
  ice?: boolean;
}

const WARN_MS = 600;
const GRAVITY = 1500;
const MAX_FALL = 900;
const GONE_MS = 700;

/**
 * A spiked weight that hangs from a ceiling and drops.
 *
 * Every drop is announced: the rock shakes and turns red, and a red shadow
 * pulses on the floor where it will land. It is only deadly while falling.
 */
export class FallingRock extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private phase: 'idle' | 'warn' | 'fall' | 'gone' = 'idle';
  private timer: number;
  private vy = 0;
  private readonly homeX: number;
  private readonly homeY: number;
  private readonly landY: number;
  private readonly shadow: Phaser.GameObjects.Ellipse;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    private readonly options: FallingRockOptions = {},
  ) {
    super(scene, x, y, options.ice ? TEX.rockIce : TEX.rock);
    this.homeX = x;
    this.homeY = y;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.enemies);

    scene.groups.dangers.add(this);
    this.body.setAllowGravity(false);
    this.body.setSize(22, 26);
    this.body.setOffset(5, 4);
    this.body.enable = false;

    // Find the first solid tile below; the rock shatters on its surface.
    const tile = GAME.TILE_SIZE;
    let row = Math.floor(y / tile) + 1;
    const lastRow = scene.level.heightTiles;
    while (row < lastRow && !scene.level.isSolidAt(x, row * tile + 1)) row++;
    this.landY = row * tile;

    this.shadow = scene.add
      .ellipse(x, this.landY - 2, 30, 8, 0xff3b30, 1)
      .setAlpha(0)
      .setDepth(DEPTH.hazards);

    this.timer = options.period !== undefined ? (options.delay ?? 0) : 0;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    this.timer -= delta;

    switch (this.phase) {
      case 'idle':
        if (this.shouldDrop()) this.warn();
        break;
      case 'warn':
        this.x = this.homeX + Math.sin(time / 25) * 2;
        this.shadow.setAlpha(0.35 + 0.3 * Math.sin(time / 60));
        if (this.timer <= 0) this.drop();
        break;
      case 'fall': {
        const dt = Math.min(delta, 40) / 1000;
        this.vy = Math.min(this.vy + GRAVITY * dt, MAX_FALL);
        this.y += this.vy * dt;
        if (this.y + 14 >= this.landY) this.shatter();
        break;
      }
      case 'gone':
        if (this.timer <= 0) this.rearm();
        break;
    }
  }

  private shouldDrop(): boolean {
    if (this.options.period !== undefined) return this.timer <= 0;
    if (this.timer > 0) return false;

    const player = (this.scene as GameScene).player;
    if (!player || player.dead) return false;
    const range = (this.options.range ?? 4) * GAME.TILE_SIZE;
    return Math.abs(player.x - this.homeX) <= range && player.y > this.homeY;
  }

  private warn(): void {
    this.phase = 'warn';
    this.timer = WARN_MS;
    this.setTint(0xff6b5e);
    sfx(this.scene, 'warn', 0.05);
  }

  private drop(): void {
    this.phase = 'fall';
    this.x = this.homeX;
    this.vy = 0;
    this.body.enable = true;
  }

  private shatter(): void {
    this.phase = 'gone';
    this.timer = GONE_MS;
    this.body.enable = false;
    this.setVisible(false);
    this.shadow.setAlpha(0);

    const scene = this.scene as GameScene;
    scene.burst(this.x, this.landY - 4, this.options.ice ? 0xcff2ff : 0xa99fb5, 10);
    const cam = scene.cameras.main;
    if (Math.abs(cam.midPoint.x - this.x) < GAME.WIDTH / 2) {
      cam.shake(90, 0.004);
      sfx(scene, 'crash', 0.06);
    }
  }

  private rearm(): void {
    this.phase = 'idle';
    this.clearTint();
    this.setPosition(this.homeX, this.homeY);
    this.setVisible(true).setAlpha(0);
    this.scene.tweens.add({ targets: this, alpha: 1, duration: 250 });
    this.timer = this.options.period ?? 900;
  }
}
