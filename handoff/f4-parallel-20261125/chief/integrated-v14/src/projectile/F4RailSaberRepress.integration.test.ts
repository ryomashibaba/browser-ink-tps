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

function gameWith(weapon: 'rail-charger' | 'ink-saber', playable = true) {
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
  const app = { root: new Entity('release-test') };
  vi.spyOn(Entity.prototype, 'addComponent').mockImplementation(() => null as never);
  const feedback = { weaponSwitch: vi.fn(), updateChargeVisual: vi.fn(), shot: vi.fn(), impact: vi.fn(), beam: vi.fn(), melee: vi.fn() };
  const cpu = Object.assign(Object.create(CpuAgentSystem.prototype), { bots: [], stats, f3dSourceGoals: null }) as CpuAgentSystem;
  const p = new ProjectileSystem(app as never, [], {
    hasF4WholeResearchTrimesh: true, castStageSegment: () => null,
    castStageInkSphere: () => null, castCharacterFootSupport: () => null, castStageInkBox: () => null, f4PaintAtStageHit: () => null,
  } as never, { enqueue: vi.fn() } as never, resources, new CombatTargetSystem(app as never, stats),
  cpu, feedback as never, stats);
  if (playable) p.enableF4PlayableShooterControls();
  p.enableNativeSourceHumanPhysicalContact(() => 'HUMAN');
  p.setPlayerWeapon(weapon);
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

  const holdPool = () => {
    for (const slot of slots.slice(1)) slot.reservedForVolley = true;
    return () => { for (const slot of slots.slice(1)) slot.reservedForVolley = false; };
  };
  return { holdPool, stats, feedback, payments, tick, ticks, mouse, hold, releaseRepress, p };
}



it('releases the earned full Rail beam and starts a new charge on the next tick', () => {
  const game = gameWith('rail-charger');
  game.hold(70);
  game.releaseRepress();
  expect(game.feedback.beam).toHaveBeenCalledOnce();
  expect(game.payments.mock.calls.map(([ink])=>ink)).toEqual([18]);
  expect(game.stats.playerWeaponAction).toBe('FULL_CHARGE_SHOT');
  game.ticks(70);
  expect(game.feedback.beam).toHaveBeenCalledOnce();
  game.mouse('pointerup');
  game.tick();
  expect(game.feedback.beam).toHaveBeenCalledTimes(2);
  expect(game.payments.mock.calls.map(([ink])=>ink)).toEqual([18,18]);
});

it('settles a genuinely released partial Rail windup rather than merging it with the next hold', () => {
  const game = gameWith('rail-charger');
  game.hold(1);
  game.releaseRepress();
  expect(game.p.f4HeldChargeStage).toBeNull();
  expect(game.p.f4ChargeReleasePending).toBe(true);
  expect(game.feedback.updateChargeVisual.mock.lastCall?.[5]).toBe(false);
  game.ticks(55);
  expect(game.p.f4ChargeReleasePending).toBe(false);
  expect(game.feedback.beam).toHaveBeenCalledOnce();
  expect(game.payments.mock.calls[0]![0]).toBeLessThan(18);
  game.ticks(30);
  expect(game.feedback.beam).toHaveBeenCalledOnce();
});

it('reserves and emits one charged Saber blade and wave even if released and repressed between samples', () => {
  const game = gameWith('ink-saber');
  game.hold(17);
  game.releaseRepress();
  expect(game.stats.playerWeaponAction).toBe('CHARGED_SLASH');
  expect(game.payments.mock.calls.map(([ink])=>ink)).toEqual([6]);
  game.ticks(30);
  expect(game.feedback.melee).toHaveBeenCalledOnce();
  expect(game.feedback.shot).toHaveBeenCalledOnce();
  expect(game.payments).toHaveBeenCalledOnce();
  game.mouse('pointerup');
  game.tick();
  expect(game.payments.mock.calls.map(([ink])=>ink)).toEqual([6,6]);
});

it('holds one Saber release through temporary pool pressure without extending the original window', () => {
  const game = gameWith('ink-saber');
  game.hold(17);
  const free = game.holdPool();
  game.releaseRepress();
  game.ticks(2);
  expect(game.payments).not.toHaveBeenCalled();
  free();
  game.tick();
  expect(game.payments.mock.calls.map(([ink])=>ink)).toEqual([6]);

  const late = gameWith('ink-saber');
  late.hold(17);
  const freeLate = late.holdPool();
  late.releaseRepress();
  for(let i=0;i<4;i++){
    late.mouse('pointerup'); late.tick();
    late.mouse('pointerdown'); late.tick();
  }
  freeLate();
  late.ticks(20);
  expect(late.payments).not.toHaveBeenCalled();
});

it.each(['rail-charger','ink-saber'] as const)('%s never turns revoked or legacy input into a paid release', weapon => {
  const aborted = gameWith(weapon);
  aborted.hold(70);
  aborted.mouse('pointerup');
  aborted.mouse('pointerdown');
  aborted.tick(false);
  aborted.mouse('pointerup');
  aborted.ticks(15);
  expect(aborted.payments).not.toHaveBeenCalled();
  const legacy=gameWith(weapon,false);
  legacy.hold(70);
  legacy.releaseRepress();
  legacy.ticks(15);
  expect(legacy.payments).not.toHaveBeenCalled();
});

it('keeps the last pre-full Rail frame partial in feedback and actual paid release', () => {
  const game = gameWith('rail-charger');
  game.hold(59);
  const held = game.p.f4HeldChargeStage;
  const visualStage = game.feedback.updateChargeVisual.mock.lastCall?.[7];
  game.mouse('pointerup');
  game.tick();
  expect(game.payments.mock.calls[0]![0]).toBeLessThan(18);
  expect(game.stats.playerWeaponAction).toBe('PARTIAL_CHARGE_SHOT');
  expect(held).toBe('PARTIAL');
  expect(visualStage).toBe('PARTIAL');
  expect(game.p.f4HeldChargeStage).toBeNull();
});
