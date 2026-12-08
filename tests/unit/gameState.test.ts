import { beforeEach, describe, expect, it } from 'vitest';
import { gameState } from '@/systems/GameState';

describe('gameState checkpoints', () => {
  beforeEach(() => gameState.startRun('1-2'));

  it('keeps a checkpoint across restarts of the same level', () => {
    gameState.setCheckpoint(100, 200);
    gameState.startLevel('1-2');
    expect(gameState.checkpoint).toEqual({ levelId: '1-2', x: 100, y: 200 });
  });

  it('drops the checkpoint when another level starts or a new run begins', () => {
    gameState.setCheckpoint(100, 200);
    gameState.startLevel('1-3');
    expect(gameState.checkpoint).toBeNull();

    gameState.startLevel('1-2');
    gameState.setCheckpoint(100, 200);
    gameState.startRun('1-2');
    expect(gameState.checkpoint).toBeNull();
  });

  it('refills lives to three but never lowers them', () => {
    gameState.loseLife();
    gameState.loseLife();
    gameState.refillLives();
    expect(gameState.lives).toBe(3);
    gameState.lives = 5;
    gameState.refillLives();
    expect(gameState.lives).toBe(5);
  });
});
