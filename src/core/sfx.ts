import Phaser from 'phaser';

/**
 * Tiny synthesized sound effects: no audio files, no downloads.
 *
 * Each effect is a list of notes played back to back on one oscillator.
 * Silently does nothing when Web Audio is unavailable, still locked by the
 * browser, or the game is muted, so the game stays playable without sound.
 */

type Wave = OscillatorType;
/** [start Hz, end Hz, seconds, wave] */
type Note = [number, number, number, Wave];

const SOUNDS = {
  jump: [[320, 620, 0.09, 'square']],
  coin: [
    [988, 988, 0.05, 'square'],
    [1319, 1319, 0.12, 'square'],
  ],
  stomp: [[260, 80, 0.12, 'square']],
  hurt: [[440, 160, 0.18, 'sawtooth']],
  spring: [[200, 900, 0.18, 'triangle']],
  die: [
    [523, 392, 0.12, 'square'],
    [392, 262, 0.12, 'square'],
    [262, 110, 0.3, 'square'],
  ],
  checkpoint: [
    [523, 523, 0.08, 'triangle'],
    [659, 659, 0.08, 'triangle'],
    [784, 784, 0.08, 'triangle'],
    [1047, 1047, 0.2, 'triangle'],
  ],
  crumble: [[180, 60, 0.22, 'sawtooth']],
  crash: [[120, 40, 0.25, 'square']],
  warn: [[880, 880, 0.06, 'triangle']],
  land: [[140, 70, 0.06, 'triangle']],
  gust: [[300, 120, 0.35, 'sawtooth']],
  crystal: [
    [1568, 1568, 0.05, 'triangle'],
    [2093, 2093, 0.05, 'triangle'],
    [2637, 2637, 0.18, 'triangle'],
  ],
  complete: [
    [523, 523, 0.1, 'square'],
    [659, 659, 0.1, 'square'],
    [784, 784, 0.1, 'square'],
    [1047, 1047, 0.12, 'square'],
    [784, 784, 0.08, 'square'],
    [1047, 1047, 0.35, 'square'],
  ],
} satisfies Record<string, Note[]>;

export type SfxName = keyof typeof SOUNDS;

export function sfx(scene: Phaser.Scene, name: SfxName, volume = 0.08): void {
  const manager = scene.sound as Partial<Phaser.Sound.WebAudioSoundManager>;
  const ctx = manager.context;
  if (!ctx || ctx.state !== 'running' || scene.sound.mute) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    let t = ctx.currentTime;
    const peak = volume * scene.sound.volume;
    gain.gain.setValueAtTime(0.0001, t);
    for (const [from, to, seconds, wave] of SOUNDS[name] as Note[]) {
      osc.type = wave;
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.exponentialRampToValueAtTime(to, t + seconds);
      gain.gain.setValueAtTime(peak, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
      t += seconds;
    }
    osc.start();
    osc.stop(t + 0.02);
  } catch {
    // Audio is decoration; never let it break gameplay.
  }
}
