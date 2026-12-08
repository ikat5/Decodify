import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { sfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export interface WindOptions {
  /** Size in tiles, measured right and down from the object's tile. */
  w: number;
  h: number;
  /** Wind speed in px/s. Positive blows right, negative blows left. */
  force: number;
  /** Full gust cycle in ms: blowing for the first 55%, calm for the rest. Omit for steady wind. */
  period?: number;
  /** Offsets the gust cycle, ms. */
  delay?: number;
  /** Heavy snow and a light haze inside the zone. */
  storm?: boolean;
}

const WARN_MS = 600;

/**
 * A rectangle of wind. While it blows, a player inside it drifts at `force`
 * px/s on top of their own movement (see `Player.wind`).
 *
 * Readable on purpose: chevrons show the direction, glow while blowing and
 * flicker just before a gust starts; streaks fly with the wind.
 */
export class WindZone extends Phaser.GameObjects.Zone {
  /** Test hook: force the wind on (true) or off (false); null = follow the cycle. */
  forced: boolean | null = null;
  blowing = false;

  private readonly bounds: Phaser.Geom.Rectangle;
  private readonly streaks: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly chevrons: Phaser.GameObjects.Graphics;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    private readonly options: WindOptions,
  ) {
    const tile = GAME.TILE_SIZE;
    const width = options.w * tile;
    const height = options.h * tile;
    const left = x - tile / 2;
    const top = y - tile / 2;
    super(scene, left + width / 2, top + height / 2, width, height);
    scene.add.existing(this);
    this.bounds = new Phaser.Geom.Rectangle(left, top, width, height);
    scene.windZones.push(this);

    const dir = Math.sign(options.force) || 1;

    this.chevrons = scene.add.graphics().setDepth(DEPTH.hazards).setAlpha(0.15);
    this.chevrons.lineStyle(3, 0xffffff, 1);
    for (let cx = left + tile; cx < left + width - tile / 2; cx += tile * 3) {
      for (const cy of [top + height - tile * 1.5, top + tile * 0.75]) {
        this.chevrons.beginPath();
        this.chevrons.moveTo(cx - 6 * dir, cy - 7);
        this.chevrons.lineTo(cx + 6 * dir, cy);
        this.chevrons.lineTo(cx - 6 * dir, cy + 7);
        this.chevrons.strokePath();
      }
    }

    const speed = Math.abs(options.force) * 4 + 120;
    this.streaks = scene.add
      .particles(0, 0, TEX.particle, {
        emitZone: { type: 'random', source: this.bounds, quantity: 1 } as never,
        frequency: 45,
        lifespan: Math.min(1400, (width / speed) * 1000),
        speedX: { min: dir * speed * 0.8, max: dir * speed },
        speedY: { min: -10, max: 10 },
        scaleX: 2.6,
        scaleY: 0.28,
        alpha: { start: 0.55, end: 0 },
        emitting: false,
      })
      .setDepth(DEPTH.effects);

    if (options.storm) {
      scene.add
        .rectangle(left, top, width, height, 0xeaf4ff, 0.12)
        .setOrigin(0, 0)
        .setDepth(DEPTH.effects - 1);
      scene.add
        .particles(0, 0, TEX.particle, {
          emitZone: { type: 'random', source: this.bounds, quantity: 1 } as never,
          frequency: 28,
          lifespan: 1600,
          speedX: { min: dir * 60, max: dir * 160 },
          speedY: { min: 30, max: 90 },
          scale: { min: 0.3, max: 0.7 },
          alpha: { start: 0.85, end: 0 },
        })
        .setDepth(DEPTH.effects);
    }
  }

  /** Wind this zone applies at a world position, px/s. */
  forceAt(px: number, py: number): number {
    return this.blowing && this.bounds.contains(px, py) ? this.options.force : 0;
  }

  /** Advance the gust cycle. Called by GameScene every frame. */
  tick(time: number): void {
    const { period, delay = 0 } = this.options;
    let on = true;
    let warn = false;
    if (period !== undefined) {
      const t = (((time + delay) % period) + period) % period;
      on = t < period * 0.55;
      warn = !on && t > period - WARN_MS;
    }
    if (this.forced !== null) {
      on = this.forced;
      warn = false;
    }

    if (on && !this.blowing && this.onScreen()) sfx(this.scene, 'gust', 0.04);
    this.blowing = on;
    this.streaks.emitting = on;
    this.chevrons.setAlpha(on ? 0.7 : warn ? 0.25 + 0.35 * Math.abs(Math.sin(time / 70)) : 0.12);
  }

  private onScreen(): boolean {
    return Phaser.Geom.Rectangle.Overlaps(this.scene.cameras.main.worldView, this.bounds);
  }
}
