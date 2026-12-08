import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import { gameState } from '@/systems/GameState';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A banner the player touches to save their place. After that, dying respawns
 * here instead of at the level start. Place it in the empty tile above the
 * floor, like the goal.
 */
export class Checkpoint extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  reached = false;
  /** The tile centre the player respawns at. */
  readonly spawnX: number;
  readonly spawnY: number;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.checkpoint, 0);
    this.spawnX = x;
    this.spawnY = y;
    this.setOrigin(0.5, 1);
    this.y = y + GAME.TILE_SIZE / 2;
    this.setDepth(DEPTH.items);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    scene.groups.checkpoints.add(this);

    const saved = gameState.checkpoint;
    if (saved && saved.x === x && saved.y === y) this.light();
  }

  /** Returns true only the first time it is touched. */
  activate(): boolean {
    if (this.reached) return false;
    this.light();
    gameState.setCheckpoint(this.spawnX, this.spawnY);
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.35,
      scaleY: 1.2,
      duration: 120,
      yoyo: true,
      ease: 'Back.easeOut',
    });
    return true;
  }

  private light(): void {
    this.reached = true;
    this.setFrame(1);
  }
}
