import { describe, expect, it, vi } from 'vitest';
import { Vec3 } from 'playcanvas';
import { GameFeedback } from './GameFeedback';
import { F4AudioBus, spatialVoiceKey as nextSpatialVoiceKey } from './F4AudioBus.mjs';

const spatialVoiceKey = nextSpatialVoiceKey ?? ((key: string | undefined) => key);

function fakeContext() {
  const makeParam = () => ({
    value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {},
    cancelScheduledValues() {}, setTargetAtTime() {},
  });
  const makeNode = () => ({ connect() {}, disconnect() {} });
  const ctx = {
    state: 'running', currentTime: 10, destination: makeNode(),
    createGain: () => ({ ...makeNode(), gain: makeParam() }),
    createOscillator: () => ({
      ...makeNode(), frequency: makeParam(), type: 'sine',
      start() {}, stop() {}, onended: null,
    }),
  };
  return ctx;
}

function setup() {
  const ctx = fakeContext();
  const bus = new F4AudioBus(() => ctx as unknown as AudioContext);
  bus.unlock();
  const play = (key: string, priority = 2, volume = .03) =>
    bus.play({ frequency: 420, end: 300, duration: .12,
      volume, wave: 'triangle', priority, key, cooldown: .025 });
  return { play, ctx, bus };
}

describe('F4 battle audio under simultaneous events', () => {
  it('splits genuinely opposite world positions using the locked canvas orientation', () => {
    const canvas = { dataset: {} };
    const ctx = fakeContext();
    vi.stubGlobal('document', { pointerLockElement: canvas });
    vi.stubGlobal('window', { AudioContext: class { constructor() { return ctx; } } });
    try {
      const feedback = Object.assign(Object.create(GameFeedback.prototype), {
        canvas, f4Presentation: true, handledCues: new Set(),
      }) as {
        setF4Listener(position: Vec3, forward: Vec3): void;
        unlockAudio(): void;
        playTone(frequency: number, volume: number, duration: number, wave: string,
          ratio: number, priority: number, position: Vec3, texture: undefined, key: string): boolean;
      };
      feedback.setF4Listener(new Vec3(0, 0, 0), new Vec3(0, 0, -1));
      feedback.unlockAudio();
      const cue = (x: number, z: number) =>
        feedback.playTone(245, .03, .065, 'triangle', .5, 0,
          new Vec3(x, 0, z), undefined, 'remote-shot');
      expect(cue(-10, -5)).toBe(true);
      expect(cue(10, -5)).toBe(true);
      expect(cue(12, -5)).toBe(false);
      expect(cue(0, -45)).toBe(false); // attenuation/range still apply
      expect(cue(0, -8)).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('admits both attack flanks, but throttles redundant same-flank shots', () => {
    const { play } = setup();
    expect(play(spatialVoiceKey('remote-shot', -.8)!, 0)).toBe(true);
    expect(play(spatialVoiceKey('remote-shot', .8)!, 0)).toBe(true);
    expect(play(spatialVoiceKey('remote-shot', -.5)!, 0)).toBe(false);
    expect(play(spatialVoiceKey('remote-shot', .1)!, 0)).toBe(true);
    expect(play(spatialVoiceKey('remote-shot', -.1)!, 0)).toBe(false);
    expect(spatialVoiceKey(undefined, .8)).toBeUndefined();
  });

  it('preserves local hit and hurt over even louder same-priority field sounds', () => {
    const { play } = setup();
    for (let i = 0; i < 10; i++) expect(play('field-' + i, 2, .07)).toBe(true);
    expect(play('other-field')).toBe(false);
    expect(play('local-hit', 2, .024)).toBe(true);
    expect(play('local-hurt', 2, .024)).toBe(true);
    expect(play('local-hit')).toBe(false); // do not double-play direct and fallback
    expect(play('more-field')).toBe(false);
    expect(play('time-up', 3)).toBe(true); // stronger reserve remains available
    expect(play('local-splat', 3)).toBe(true);
    expect(play('local-respawn', 3)).toBe(true);
  });

  it('never steals a high-priority voice, or another local hit/hurt', () => {
    const { play, ctx } = setup();
    for (let i = 0; i < 8; i++) expect(play('critical-' + i, 3)).toBe(true);
    expect(play('local-hit')).toBe(true);
    expect(play('local-hurt')).toBe(true);
    ctx.currentTime += 1;
    expect(play('local-hit')).toBe(false);
    expect(play('local-hurt')).toBe(false);
  });
});


describe('F4 mute transitions', () => {
  it('drops pre-mute voices and cooldowns before restoring sound', () => {
    const { play, bus } = setup();
    expect(play('local-hit')).toBe(true);
    bus.setMuted(false);
    expect(play('local-hit')).toBe(false); // unchanged preference preserves deduplication
    bus.setMuted(true);
    expect(play('local-splat', 3)).toBe(false);
    bus.setMuted(false);
    expect(play('local-hit')).toBe(true); // new genuine hit is audible immediately
    expect(play('local-hit')).toBe(false);
  });
  it('clears stale capacity even if the audio context was suspended while muted', () => {
    const { play, bus, ctx } = setup();
    for (let i = 0; i < 12; i++) expect(play('critical-' + i, 3)).toBe(true);
    bus.setMuted(true);
    ctx.state = 'suspended';
    bus.setMuted(false);
    ctx.state = 'running';
    expect(play('local-hit')).toBe(true);
    expect(play('critical-0', 3)).toBe(true);
  });
});
