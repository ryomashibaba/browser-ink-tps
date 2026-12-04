import { Entity, Vec3 } from 'playcanvas';
import { afterEach, expect, it, vi } from 'vitest';
import { ProjectileSystem } from './ProjectileSystem';
import { CpuAgentSystem } from '../ai/CpuAgentSystem';
import { CombatTargetSystem } from '../combat/CombatTargetSystem';
import { PlayerResources } from '../combat/PlayerResources';
import { PerformanceStats } from '../core/PerformanceStats';
import { Team } from '../ink/types';
import { PlayerInput } from '../input/PlayerInput';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function lockedPrimary() {
  type Handler = (event: { button: number; preventDefault(): void }) => void;
  const handlers = new Map<string, Handler>();
  const canvas = { addEventListener: (name: string, cb: Handler) => handlers.set(name, cb) };
  vi.stubGlobal('window', { addEventListener: () => undefined });
  vi.stubGlobal('document', { addEventListener: () => undefined, pointerLockElement: canvas, hidden: false });
  const input = new PlayerInput(canvas as unknown as HTMLCanvasElement);
  const primary = (type: string) => handlers.get(type)!({ button: 0, preventDefault() {} });
  return { input, primary };
}

function create(playable = true) {
  const stats = new PerformanceStats();
  const resources = new PlayerResources(stats);
  const payments = vi.spyOn(resources, 'tryConsumeShotInk');
  const app = { root: new Entity('canopy-test') };
  vi.spyOn(Entity.prototype, 'addComponent').mockImplementation(() => null as never);
  const feedback = { weaponSwitch: vi.fn(), updateChargeVisual: vi.fn(), shot: vi.fn(), impact: vi.fn() };
  const cpu = Object.assign(Object.create(CpuAgentSystem.prototype), { bots: [], stats, f3dSourceGoals: null }) as CpuAgentSystem;
  const p = new ProjectileSystem(app as never, [], {
    hasF4WholeResearchTrimesh: true, castStageSegment: () => null,
    castStageInkBox: () => null, f4PaintAtStageHit: () => null,
  } as never, { enqueue: vi.fn() } as never, resources, new CombatTargetSystem(app as never, stats),
  cpu, feedback as never, stats);
  if (playable) p.enableF4PlayableShooterControls();
  p.enableNativeSourceHumanPhysicalContact(() => 'HUMAN');
  p.setPlayerWeapon('canopy-guard');
  const tick = (held = false, pressed = false, allowed = true, secondary = false) =>
    p.fixedUpdate(1 / 60, held, secondary, new Vec3(0, 1, .45), new Vec3(0, 0, 1), Team.A,
      new Vec3(0, .58, 0), allowed, true, undefined, pressed);
  const idle = (frames = 70) => { for (let i = 0; i < frames; i++) tick(); };
  return { stats, feedback, payments, tick, idle };
}

function openAfterRecovery(playable = true) {
  const f = create(playable);
  f.tick(true, true);
  for (let i = 0; i < 65; i++) f.tick(true);
  expect(f.feedback.shot).toHaveBeenCalledTimes(1);
  expect(f.stats.playerWeaponGuarding).toBe(true);
  return f;
}

it('closes the open shield, then reserves and emits exactly one paid re-press', () => {
  const f = create();
  const { input, primary } = lockedPrimary();
  const frame = () => f.tick(input.fireHeld, input.consumePrimaryPressed());
  primary('pointerdown');
  for (let i = 0; i < 66; i++) frame();
  expect(f.stats.playerWeaponGuarding).toBe(true);
  expect(f.feedback.shot).toHaveBeenCalledTimes(1);
  // The prior native sample is held. Mouse-up, mouse-down and mouse-up
  // fit before the next sample, which carries one physical press latch.
  const ink = f.stats.playerInkPercent;
  primary('pointerup');
  primary('pointerdown');
  primary('pointerup');
  frame();
  expect(input.consumePrimaryPressed()).toBe(false);
  expect(f.stats.playerWeaponGuarding).toBe(false);
  expect(f.feedback.shot).toHaveBeenCalledTimes(1);
  expect(f.stats.playerInkPercent).toBe(ink);
  f.tick();
  expect(f.payments).toHaveBeenCalledTimes(2);
  const [first, second] = f.payments.mock.calls;
  expect(second).toEqual(first);
  expect(f.stats.playerInkPercent).toBeCloseTo(ink - first![0]!, 6);
  expect(f.stats.shotsFired).toBe(2);
  f.idle(9);
  expect(f.feedback.shot).toHaveBeenCalledTimes(1);
  f.tick();
  expect(f.feedback.shot).toHaveBeenCalledTimes(2);
  f.idle();
  expect(f.feedback.shot).toHaveBeenCalledTimes(2);
  expect(f.payments).toHaveBeenCalledTimes(2);
});

it.each(['release-only', 'secondary-held', 'input-gated', 'legacy'])(
  'does not shoot after guarding on %s', (variant) => {
    const f = openAfterRecovery(variant !== 'legacy');
    f.tick(false, variant !== 'release-only', variant !== 'input-gated', variant === 'secondary-held');
    f.idle();
    expect(f.feedback.shot).toHaveBeenCalledTimes(1);
  },
);

it('clears the buffered post-guard re-press on action loss before weapon reservation', () => {
  const f = openAfterRecovery();
  f.tick(false, true);
  f.tick(false, false, false);
  f.idle();
  expect(f.feedback.shot).toHaveBeenCalledTimes(1);
});

it('accepts a fresh short press after an earlier closed-canopy press expired in cooldown', () => {
  const f = create();
  f.tick(true, true);
  f.idle(15); // First volley emitted, then pre-open shield intent cancelled.
  f.tick(true, true); // Too early; this press expires before cooldown ends.
  for (let i = 0; i < 48; i++) f.tick(true);
  expect(f.feedback.shot).toHaveBeenCalledTimes(1);
  expect(f.stats.playerWeaponGuarding).toBe(false);
  f.tick(false, true);
  f.idle();
  expect(f.feedback.shot).toHaveBeenCalledTimes(2);
  expect(f.payments).toHaveBeenCalledTimes(2);
});
