import Phaser from 'phaser';
import { GAME } from '@/config/game';
import { seededRandom } from '@/utils/math';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Background scenery with no collision. Drawn behind the tiles and in front
 * of the parallax sky. `x`/`y` are the centre of the top-left tile; sizes are
 * in tiles.
 */

const BEHIND_TILES = -5;
const T = GAME.TILE_SIZE;

/** A frozen waterfall, 2 tiles wide and `h` tall, with a slow shimmer. */
export function createIcefall(scene: GameScene, x: number, y: number, h: number) {
  const left = x - T / 2;
  const top = y - T / 2;
  const height = h * T;
  const g = scene.add.graphics().setDepth(BEHIND_TILES);
  g.fillStyle(0x9fdcf5, 0.85);
  g.fillRect(left + 4, top, T * 2 - 8, height);
  g.fillStyle(0xd9f4ff, 0.9);
  [8, 22, 38, 50].forEach((dx, i) => g.fillRect(left + dx, top, 4 + (i % 2) * 2, height));
  // a frozen splash at the bottom
  g.fillStyle(0xe8f8ff, 1);
  g.fillEllipse(left + T, top + height - 4, T * 2 + 16, 14);

  const shine = scene.add
    .rectangle(left + 4, top, T * 2 - 8, 26, 0xffffff, 0.45)
    .setOrigin(0, 0)
    .setDepth(BEHIND_TILES);
  scene.tweens.add({
    targets: shine,
    y: top + height - 26,
    duration: 2200 + h * 60,
    repeat: -1,
    ease: 'Sine.easeInOut',
    yoyo: true,
  });
  return g;
}

/** A dark ice-cave backdrop with glowing crystals in the walls. */
export function createCave(scene: GameScene, x: number, y: number, w: number, h: number) {
  const left = x - T / 2;
  const top = y - T / 2;
  const g = scene.add.graphics().setDepth(BEHIND_TILES - 1);
  g.fillStyle(0x0d1a2b, 0.94);
  g.fillRect(left, top, w * T, h * T);
  const rand = seededRandom(Math.floor(x));
  for (let i = 0; i < w / 3; i++) {
    const cx = left + rand() * w * T;
    const cy = top + rand() * h * T;
    g.fillStyle(0x3fb7ff, 0.18);
    g.fillCircle(cx, cy, 14);
    g.fillStyle(0x7fe0ff, 0.7);
    g.fillTriangle(cx - 4, cy + 6, cx, cy - 8, cx + 4, cy + 6);
  }
  return g;
}

/** A cluster of glowing crystals that pulses softly. */
export function createCrystals(scene: GameScene, x: number, y: number) {
  const g = scene.add.graphics({ x, y: y + T / 2 }).setDepth(BEHIND_TILES);
  g.fillStyle(0x3fb7ff, 0.25);
  g.fillCircle(0, -14, 22);
  [
    [-10, 14, 6],
    [0, 24, 7],
    [10, 16, 5],
  ].forEach(([dx, hgt, half]) => {
    g.fillStyle(0x6fd3ff, 1);
    g.fillTriangle(dx - half, 0, dx, -hgt, dx + half, 0);
    g.fillStyle(0xd9f6ff, 1);
    g.fillTriangle(dx - half / 3, -2, dx, -hgt + 3, dx + half / 3, -2);
  });
  scene.tweens.add({
    targets: g,
    alpha: 0.6,
    duration: 900 + (Math.floor(x) % 5) * 120,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });
  return g as Phaser.GameObjects.GameObject;
}
