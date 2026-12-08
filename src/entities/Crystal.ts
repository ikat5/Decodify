import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import { Coin } from '@/entities/Coin';
import type { GameScene } from '@/scenes/GameScene';

/** A rare blue crystal: counts as a coin and is worth 100 points in total. */
export class Crystal extends Coin {
  private readonly halo: Phaser.GameObjects.Image;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y);
    this.setTexture(TEX.crystal);
    this.bonus = 90;

    this.halo = scene.add
      .image(x, y, TEX.particle)
      .setScale(4)
      .setTint(0x6fd3ff)
      .setAlpha(0.35)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.items - 1);
    scene.tweens.add({
      targets: this.halo,
      alpha: 0.1,
      scale: 5,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  override collect(): boolean {
    if (!super.collect()) return false;
    this.scene.tweens.killTweensOf(this.halo);
    this.halo.destroy();
    return true;
  }
}
