import { registerEntity } from '@/core/Registry';
import { Checkpoint } from '@/entities/Checkpoint';
import { Coin } from '@/entities/Coin';
import { CrumblePlatform } from '@/entities/CrumblePlatform';
import { Crystal } from '@/entities/Crystal';
import { createCave, createCrystals, createIcefall } from '@/entities/Decor';
import { WindZone } from '@/entities/WindZone';
import { FallingRock } from '@/entities/FallingRock';
import { Goal } from '@/entities/Goal';
import { MovingPlatform } from '@/entities/MovingPlatform';
import { Npc } from '@/entities/Npc';
import { Walker } from '@/entities/enemies/Walker';

/**
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  YOUR GAME LIVES HERE                                            │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * Every object in a level JSON is created by a factory registered below.
 * `"type": "coin"` in JSON -> the coin factory -> `new Coin(...)`.
 *
 * The built-ins are registered first. Add your own in the PARTICIPANT ZONE.
 *
 * The factory receives pixel coordinates (the level loader has already
 * converted the tile position for you).
 */

/* ------------------------------------------------------------ built-ins */

registerEntity('coin', (scene, spec) => new Coin(scene, spec.x, spec.y));

registerEntity('enemy.walker', (scene, spec) => {
  const walker = new Walker(scene, spec.x, spec.y);
  // Optional `"speed"` (px/s) makes a faster guard.
  if (typeof spec.speed === 'number') walker.speed = spec.speed;
  return walker;
});

registerEntity('goal', (scene, spec) => new Goal(scene, spec.x, spec.y));

registerEntity('platform.moving', (scene, spec) => {
  return new MovingPlatform(scene, spec.x, spec.y, {
    dx: Number(spec.dx ?? 0),
    dy: Number(spec.dy ?? 0),
    speed: Number(spec.speed ?? 80),
    ice: spec.ice === true,
  });
});

registerEntity('checkpoint', (scene, spec) => new Checkpoint(scene, spec.x, spec.y));

registerEntity('platform.crumble', (scene, spec) => {
  return new CrumblePlatform(scene, spec.x, spec.y, {
    holdMs: typeof spec.holdMs === 'number' ? spec.holdMs : undefined,
    respawnMs: typeof spec.respawnMs === 'number' ? spec.respawnMs : undefined,
    ice: spec.ice === true,
  });
});

registerEntity('hazard.rock', (scene, spec) => {
  return new FallingRock(scene, spec.x, spec.y, {
    period: typeof spec.period === 'number' ? spec.period : undefined,
    delay: typeof spec.delay === 'number' ? spec.delay : undefined,
    range: typeof spec.range === 'number' ? spec.range : undefined,
    ice: spec.ice === true,
  });
});

registerEntity('crystal', (scene, spec) => new Crystal(scene, spec.x, spec.y));

registerEntity('zone.wind', (scene, spec) => {
  return new WindZone(scene, spec.x, spec.y, {
    w: Number(spec.w ?? 4),
    h: Number(spec.h ?? 4),
    force: Number(spec.force ?? 80),
    period: typeof spec.period === 'number' ? spec.period : undefined,
    delay: typeof spec.delay === 'number' ? spec.delay : undefined,
    storm: spec.storm === true,
  });
});

registerEntity('deco.icefall', (scene, spec) =>
  createIcefall(scene, spec.x, spec.y, Number(spec.h ?? 6)),
);
registerEntity('deco.cave', (scene, spec) =>
  createCave(scene, spec.x, spec.y, Number(spec.w ?? 8), Number(spec.h ?? 6)),
);
registerEntity('deco.crystals', (scene, spec) => createCrystals(scene, spec.x, spec.y));

registerEntity('npc.keeper', (scene, spec) => {
  return new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Keeper'),
    lines: Array.isArray(spec.lines) ? spec.lines.map(String) : [],
    // Optional: `"texture": "npc-smith"` in level JSON after preloading
    // `assets/npc-smith.png`. See docs/CHARACTERS.md.
    texture: typeof spec.texture === 'string' ? spec.texture : undefined,
  });
});

/* ------------------------------------------------- PARTICIPANT ZONE ___ */

// TODO(workshop): register your NPC here (challenge 1).
// TODO(workshop): register your enemy here (challenge 2).
// TODO(workshop): register your collectible here (challenge 6).
//
// One line each. The walkthroughs are in docs/CHALLENGES.md.
//
// Pattern:
//   import { MyThing } from '@/entities/MyThing';
//   registerEntity('my.thing', (scene, spec) => new MyThing(scene, spec.x, spec.y));

/**
 * A second NPC type. Copy this pattern for your own characters.
 *
 *   import { Npc } from '@/entities/Npc';
 *
 *   registerEntity('npc.smith', (scene, spec) =>
 *     new Npc(scene, spec.x, spec.y, {
 *       name: 'Smith',
 *       lines: ['I fix things.', 'Mostly things I broke.'],
 *     }),
 *   );
 *
 * Then in any level JSON:
 *
 *   { "type": "npc.smith", "x": 12, "y": 13 }
 */

/**
 * Your first enemy. Copy `Walker` (src/entities/enemies/Walker.ts) to a new
 * file, change how it moves, then register it here.
 *
 *   import { MySlime } from '@/entities/enemies/MySlime';
 *   registerEntity('enemy.slime', (scene, spec) => new MySlime(scene, spec.x, spec.y));
 */

// Nothing else needed: importing this file runs the registrations.
