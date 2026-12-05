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

function rotor(playable = true) {
  type Handler = (event: { button: number; preventDefault(): void }) => void;
  const handlers = new Map<string, Handler>();
  const canvas = { addEventListener: (name: string, cb: Handler) => handlers.set(name, cb) };
  vi.stubGlobal('window', { addEventListener: () => undefined });
  vi.stubGlobal('document', { addEventListener: () => undefined, pointerLockElement: canvas, hidden: false });
  const input = new PlayerInput(canvas as unknown as HTMLCanvasElement);
  const mouse = (name: string) => handlers.get(name)!({ button: 0, preventDefault() {} });
  const stats = new PerformanceStats();
  stats.playerGrounded = true;
  const resources = new PlayerResources(stats);
  const payments = vi.spyOn(resources, 'tryConsumeShotInk');
  const app = { root: new Entity('rotor-test') };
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
  p.setPlayerWeapon('rotor-splatling');
  const body = new Vec3(0, .58, 0), muzzle = new Vec3(0, 1, .58), forward = new Vec3(0, 0, 1);
  const tick = (allowed = true) => p.fixedUpdate(1 / 60, input.fireHeld, false, muzzle, forward, Team.A,
    body, allowed, allowed, undefined, input.consumePrimaryPressed());
  const ticks = (count: number) => { for (let i = 0; i < count; i++) tick(); };
  const hold = (count: number) => { mouse('pointerdown'); ticks(count); };
  const releaseRepress = () => { mouse('pointerup'); mouse('pointerdown'); tick(); };
  return { stats, feedback, payments, tick, ticks, mouse, hold, releaseRepress, p };
}

it('fires the first paid Rotor burst on time when release and the next hold straddle no physics sample', () => {
  const regular = rotor();
  regular.hold(43);
  regular.mouse('pointerup');
  regular.tick();
  expect(regular.stats.playerWeaponAction).toMatch(/^SPIN_RELEASE/);
  regular.ticks(4);
  expect(regular.feedback.shot).toHaveBeenCalledOnce();
  regular.ticks(120);
  const baseline = regular.payments.mock.calls.slice();
  expect(baseline.length).toBeGreaterThan(1);

  const close = rotor();
  close.hold(43);
  const inkBefore = close.stats.playerInkPercent;
  close.releaseRepress();
  expect(close.stats.playerWeaponAction).toMatch(/^SPIN_RELEASE/);
  expect(close.stats.playerInkPercent).toBe(inkBefore);
  close.ticks(3);
  expect(close.payments).not.toHaveBeenCalled();
  close.tick();
  expect(close.payments).toHaveBeenCalledOnce();
  expect(close.feedback.shot).toHaveBeenCalledOnce();
  close.ticks(120); // Second press stays held: no second automatic release.
  expect(close.payments.mock.calls).toEqual(baseline);
  expect(close.stats.shotsFired).toBe(regular.stats.shotsFired);
  expect(close.stats.playerWeaponAction).toMatch(/^SPIN_CHARGE/);
  close.mouse('pointerup');
  close.tick();
  expect(close.stats.playerWeaponAction).toMatch(/^SPIN_RELEASE/);
  close.ticks(4);
  expect(close.payments).toHaveBeenCalledTimes(baseline.length + 1);
});

it('does not carry windup through a too-short release into the next charge', () => {
  const game = rotor();
  game.hold(5);
  game.releaseRepress();
  expect(game.stats.playerWeaponChargePercent).toBe(0);
  game.ticks(5);
  game.mouse('pointerup');
  game.tick();
  game.ticks(90);
  expect(game.payments).not.toHaveBeenCalled();
  expect(game.feedback.shot).not.toHaveBeenCalled();
});

it('does not synthesize a release for continuous hold or the old research control path', () => {
  const playable = rotor();
  playable.hold(130);
  expect(playable.stats.playerWeaponAction).toMatch(/^SPIN_CHARGE/);
  expect(playable.payments).not.toHaveBeenCalled();
  const legacy = rotor(false);
  legacy.hold(43);
  legacy.releaseRepress();
  legacy.ticks(80);
  expect(legacy.stats.playerWeaponAction).toMatch(/^SPIN_CHARGE/);
  expect(legacy.payments).not.toHaveBeenCalled();
});

it('cannot release the paid burst through input loss on the same sample', () => {
  const game = rotor();
  game.hold(43);
  game.mouse('pointerup');
  game.mouse('pointerdown');
  game.tick(false);
  game.mouse('pointerup');
  game.ticks(80);
  expect(game.payments).not.toHaveBeenCalled();
  expect(game.feedback.shot).not.toHaveBeenCalled();
});

it('reports the mechanically usable Rotor windup, first ring and full ring, only while charging', () => {
  const game = rotor();
  game.hold(2);
  expect(game.p.f4HeldChargeStage).toBe('WINDUP');
  game.ticks(8);
  expect(game.p.f4HeldChargeStage).toBe('PARTIAL');
  game.ticks(40);
  expect(game.p.f4HeldChargeStage).toBe('FIRST');
  game.ticks(24);
  expect(game.p.f4HeldChargeStage).toBe('FIRST');
  game.tick();
  expect(game.p.f4HeldChargeStage).toBe('FULL');
  expect(game.feedback.updateChargeVisual.mock.lastCall?.[7]).toBe('FULL');
  game.mouse('pointerup');
  game.tick();
  expect(game.p.f4HeldChargeStage).toBeNull();
  expect(game.stats.playerWeaponAction).toMatch(/^SPIN_RELEASE/);
  game.ticks(4);
  expect(game.payments).toHaveBeenCalledOnce();
  expect(game.p.f4HeldChargeStage).toBeNull();
});

it('clears readiness on input cancellation, and a fresh hold starts from windup', () => {
  const game = rotor();
  game.hold(75);
  expect(game.p.f4HeldChargeStage).toBe('FULL');
  game.p.cancelF4UncommittedHumanIntent();
  expect(game.p.f4HeldChargeStage).toBeNull();
  game.mouse('pointerup'); game.tick();
  expect(game.payments).not.toHaveBeenCalled();
  game.hold(2);
  expect(game.p.f4HeldChargeStage).toBe('WINDUP');
});

it('does not claim full Rotor charge on the last slow airborne frame', () => {
  const game = rotor();
  game.stats.playerGrounded = false;
  game.hold(299);
  expect(game.stats.playerWeaponChargePercent).toBeGreaterThan(99.5);
  expect(game.p.f4HeldChargeStage).toBe('FIRST');
  expect(game.feedback.updateChargeVisual.mock.lastCall?.[7]).toBe('FIRST');
  game.tick();
  expect(game.p.f4HeldChargeStage).toBe('FULL');
});
