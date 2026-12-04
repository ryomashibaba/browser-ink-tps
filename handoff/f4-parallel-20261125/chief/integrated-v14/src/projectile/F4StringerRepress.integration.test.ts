import { Entity, Vec3 } from 'playcanvas';
import { afterEach, expect, it, vi } from 'vitest';
import { ProjectileSystem } from './ProjectileSystem';
import { CpuAgentSystem } from '../ai/CpuAgentSystem';
import { CombatTargetSystem } from '../combat/CombatTargetSystem';
import { PlayerResources } from '../combat/PlayerResources';
import { PerformanceStats } from '../core/PerformanceStats';
import { PlayerInput } from '../input/PlayerInput';
import { UndertowF3PlayablePreviewApp } from '../app/UndertowF3PlayablePreviewApp';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function stringer(playable = true) {
  type Handler = (event: { button: number; buttons: number; pointerType: string; preventDefault(): void }) => void;
  const handlers = new Map<string, Handler>();
  const canvas = { addEventListener: (name: string, cb: Handler) => handlers.set(name, cb) };
  vi.stubGlobal('window', { addEventListener: () => undefined });
  vi.stubGlobal('document', { addEventListener: () => undefined, pointerLockElement: canvas, hidden: false, hasFocus: () => true });
  const input = new PlayerInput(canvas as unknown as HTMLCanvasElement);
  if (playable) {
    input.enableF4ProvisionalControls();
    input.setSourcePrestartMovementBlocked(true);
    input.setSourcePrestartMovementBlocked(false);
  }
  const mouse = (name: string) => handlers.get(name)!({
    button: 0, buttons: name === 'pointerdown' ? 1 : 0, pointerType: 'mouse', preventDefault() {}
  });
  const stats = new PerformanceStats();
  stats.playerGrounded = true;
  const resources = new PlayerResources(stats);
  const payments = vi.spyOn(resources, 'tryConsumeShotInk');
  const app = { root: new Entity('stringer-test') };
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
  p.setPlayerWeapon('chord-stringer');
  const body = new Vec3(0, .58, 0), muzzle = new Vec3(0, 1, .58), forward = new Vec3(0, 0, 1);
  const controller = Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype), {
    input, projectiles: p, player: { canShoot: true, getPosition: () => body },
    muzzle, aim: forward, p: new Vec3(),
  }) as { stepF4MainProjectiles(dt: number, options: {
    inputOpen: boolean; guardTap: boolean; specialOwnsInput: boolean; natural: boolean;
    alive: boolean; contactTravel: undefined; primaryTap: boolean; twin: boolean; cpuActionsOpen: boolean;
  }): void };
  const tick = (allowed = true) => controller.stepF4MainProjectiles(1 / 60, {
    inputOpen: allowed, guardTap: false, specialOwnsInput: false, natural: playable, alive: allowed,
    contactTravel: undefined, primaryTap: input.consumePrimaryPressed(), twin: false, cpuActionsOpen: true,
  });
  const ticks = (count: number) => { for (let i = 0; i < count; i++) tick(); };
  const hold = (count: number) => { mouse('pointerdown'); ticks(count); };
  const releaseRepress = () => { mouse('pointerup'); mouse('pointerdown'); tick(); };
  const slots = (p as unknown as {slots: {active: boolean; reservedForVolley: boolean}[]}).slots;
  const activeArrows = () => slots.filter(s => s.active).length;
  const limitPool = () => {
    for (const slot of slots.slice(2)) slot.reservedForVolley = true;
    return () => { for (const slot of slots.slice(2)) slot.reservedForVolley = false; };
  };
  return { activeArrows, limitPool, stats, feedback, payments, tick, ticks, mouse, hold, releaseRepress, p };
}


it('releases the first paid Chord volley on the same tick when the next hold follows immediately', () => {
  const regular = stringer();
  regular.hold(70);
  regular.mouse('pointerup');
  regular.tick();
  expect(regular.payments).toHaveBeenCalledOnce();
  expect(regular.stats.shotsFired).toBe(1);
  expect(regular.activeArrows()).toBe(3);
  const game = stringer();
  game.hold(70);
  game.releaseRepress();
  expect(game.payments.mock.calls).toEqual(regular.payments.mock.calls);
  expect(game.stats.shotsFired).toBe(1);
  expect(game.stats.playerWeaponAction).toMatch(/^EXPLOSIVE_TRISHOT/);
  game.ticks(75);
  expect(game.payments).toHaveBeenCalledOnce();
  game.mouse('pointerup');
  game.tick();
  expect(game.payments).toHaveBeenCalledTimes(2);
  expect(game.stats.shotsFired).toBe(2);
  expect(game.activeArrows()).toBe(3);
});

it('finishes brief prior windup as one atomic volley rather than merging two trigger actions', () => {
  const game = stringer();
  game.hold(2);
  game.mouse('pointerup');
  game.tick();
  expect(game.payments).not.toHaveBeenCalled();
  game.mouse('pointerdown');
  game.ticks(45);
  expect(game.payments).toHaveBeenCalledOnce();
  expect(game.stats.shotsFired).toBe(1);
  game.ticks(50);
  expect(game.payments).toHaveBeenCalledOnce();
});

it('never creates a release from a continuous hold, legacy input, or input loss', () => {
  const normal = stringer();
  normal.hold(145);
  expect(normal.payments).not.toHaveBeenCalled();
  const legacy = stringer(false);
  legacy.hold(70);
  legacy.releaseRepress();
  legacy.ticks(20);
  expect(legacy.payments).not.toHaveBeenCalled();
  const gated = stringer();
  gated.hold(70);
  gated.mouse('pointerup');
  gated.mouse('pointerdown');
  gated.tick(false);
  gated.mouse('pointerup');
  gated.ticks(15);
  expect(gated.payments).not.toHaveBeenCalled();
});


it('reserves all three arrows or none, preserving the release deadline through later edges', () => {
  const game = stringer();
  game.hold(70);
  const restore = game.limitPool(); // Two slots cannot fund a three-arrow volley.
  game.releaseRepress();
  game.ticks(3);
  expect(game.payments).not.toHaveBeenCalled();
  expect(game.activeArrows()).toBe(0);
  restore();
  game.tick();
  expect(game.payments).toHaveBeenCalledOnce();
  expect(game.activeArrows()).toBe(3);

  const expired = stringer();
  expired.hold(70);
  const recover = expired.limitPool();
  expired.releaseRepress();
  for (let i=0;i<4;i++) {
    expired.mouse('pointerup');
    expired.tick();
    expired.mouse('pointerdown');
    expired.tick();
  }
  recover();
  expired.ticks(70);
  expect(expired.payments).not.toHaveBeenCalled();
  expect(expired.activeArrows()).toBe(0);
});


it('does not invent a held frame or a zero-charge recovery for a complete intervening click', () => {
  const game = stringer();
  game.hold(70);
  game.mouse('pointerup');
  game.mouse('pointerdown');
  game.mouse('pointerup');
  game.tick();
  expect(game.payments).toHaveBeenCalledOnce();
  game.tick();
  game.mouse('pointerdown');
  game.tick();
  expect(game.stats.playerWeaponChargePercent).toBeGreaterThan(0);
  game.ticks(75);
  expect(game.payments).toHaveBeenCalledOnce();
  game.mouse('pointerup');
  game.tick();
  expect(game.payments).toHaveBeenCalledTimes(2);
});

it('still recognizes an entire brief click from rest and emits just one paid volley', () => {
  const game = stringer();
  game.mouse('pointerdown');
  game.mouse('pointerup');
  game.tick();
  game.ticks(60);
  expect(game.payments).toHaveBeenCalledOnce();
  expect(game.stats.shotsFired).toBe(1);
});
