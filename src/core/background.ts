import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { Theme } from '@/types';

/**
 * Cheap parallax backdrop: three layers of shapes at different scroll factors.
 * No textures, no assets. Swap in tile sprites if you want a richer look.
 */
export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Sun / moon, pinned to the camera.
  const sun = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 1);
  sun.fillStyle(0xffffff, 0.18);
  sun.fillCircle(GAME.WIDTH - 150, 110, 80);
  sun.fillStyle(0xffffff, 0.3);
  sun.fillCircle(GAME.WIDTH - 150, 110, 52);

  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.25).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  if (theme.ice) {
    // Snow-capped peaks instead of hills.
    for (let x = -120, i = 0; x < farWidth + 260; x += 210, i++) {
      const h = 230 + ((i * 37) % 4) * 45;
      const base = GAME.HEIGHT + 10;
      far.fillStyle(0x7f9fc4, 1);
      far.fillTriangle(x, base, x + 140, base - h, x + 280, base);
      far.fillStyle(0xffffff, 1);
      far.fillTriangle(x + 98, base - h + 60, x + 140, base - h, x + 182, base - h + 60);
    }
    far.fillStyle(theme.hillFar, 1);
  } else if (theme.stone) {
    // Battlemented towers instead of hills.
    for (let x = -40, i = 0; x < farWidth + 200; x += 150, i++) {
      const h = 220 + ((i * 53) % 5) * 34;
      const top = GAME.HEIGHT - h;
      far.fillRect(x, top, 90, h);
      for (let c = 0; c < 90; c += 22) far.fillRect(x + c, top - 14, 12, 14);
      far.fillStyle(theme.accent, 0.55);
      far.fillRect(x + 39, top + 40, 12, 20);
      far.fillStyle(theme.hillFar, 1);
    }
  } else {
    for (let x = -80; x < farWidth + 200; x += 180) {
      far.fillEllipse(x, GAME.HEIGHT - 6, 340, 220);
    }
  }

  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const near = scene.add
    .graphics()
    .setScrollFactor(0.45)
    .setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = 40; x < nearWidth + 200; x += 240) {
    near.fillEllipse(x, GAME.HEIGHT + 18, 420, 210);
  }

  if (theme.ice) {
    // Gentle snowfall pinned to the screen; storms in the level add more.
    scene.add
      .particles(0, -10, TEX.particle, {
        x: { min: 0, max: GAME.WIDTH },
        frequency: 70,
        lifespan: 6000,
        speedY: { min: 30, max: 70 },
        speedX: { min: -20, max: 10 },
        scale: { min: 0.25, max: 0.55 },
        alpha: { min: 0.5, max: 0.9 },
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.clouds + 1);
  }

  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.75);
  let seed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 260) {
    const y = 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }
}
