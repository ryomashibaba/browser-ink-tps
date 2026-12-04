import RAPIER from '@dimforge/rapier3d-compat';
import { Vec3 } from 'playcanvas';
import { beforeAll, expect, it, vi } from 'vitest';
import { CpuAgentSystem } from './CpuAgentSystem';
import { CpuZipMotion } from '../special/F4CpuZipMotion.mjs';
import { Team } from '../ink/types';
import { PerformanceStats } from '../core/PerformanceStats';

beforeAll(async () => { await RAPIER.init(); });

function fixture() {
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  const floor = world.createCollider(RAPIER.ColliderDesc.cuboid(4, .1, 4).setTranslation(0, -.1, 0));
  world.step();
  const support = (_id: string, foot: Vec3) => {
    const ray = new RAPIER.Ray({ x: foot.x, y: foot.y + .14, z: foot.z }, { x: 0, y: -1, z: 0 });
    const hit = world.castRay(ray, .27, true);
    return hit?.collider.handle === floor.handle
      ? { solidId: 'return-floor', point: new Vec3(foot.x, foot.y + .14 - hit.timeOfImpact, foot.z) }
      : null;
  };
  const cpu = Object.create(CpuAgentSystem.prototype);
  const bot = {
    id: 'B1', f4LifeSerial: 1, lifeState: 'ACTIVE', mobilityState: 'F4_ZIP',
    team: Team.B, hp: 100, ink: 100, position: new Vec3(), weaponId: 'arc-blaster',
    weaponFacing: new Vec3(-1, 0, 0), weaponGuarding: false, weaponGuardHp: 100,
    fireRemaining: 1, weaponBurstCooldown: 0, weaponRollPaintCooldown: 0, weaponGuardBreakSeconds: 0,
    agent: null, thinkRemaining: 6, jumpCooldownSeconds: 0,
  };
  // Real production motion owns phase progression. This fixture drives only
  // its movement port and independently checks an actual Rapier floor.
  const motion = new CpuZipMotion({
    start: [0, 0, 0], goal: [.18, 0, 0], normal: [-1, 0, 0],
    supportId: 'return-floor', colliderHandle: 1, distance: 4,
    targetDistance: 6, targetClear: true,
  }, 10, '1');
  let tick = 10;
  const agent = { resetMoveTarget: vi.fn() };
  const projection = (foot: Vec3) => ({
    success: true, nearestPoint: foot.clone(), distanceMeters: 0,
  });
  const syncRealCpuFoot = vi.fn();
  const stepF4CpuZip = vi.fn((_id: string, foot: Vec3, delta: Vec3, _handle: number, _normal: unknown, landing: boolean) => {
    const next = foot.clone().add(delta);
    next.x = Math.min(.18, next.x);
    if (landing) next.y = 0;
    return { foot: next.toArray(), wallContact: next.x >= .18, grounded: landing && !!support(bot.id, next),
      supportId: landing && support(bot.id, next) ? 'return-floor' : null };
  });
  const moveF4WholeDrop = vi.fn();
  const zipEnd = vi.fn();
  Object.assign(cpu, {
    bots: [bot], f4WholeNavigation: true, phase14qF2RecoverableSteps: true,
    f3dSourceGoals: { isLiveRejoinedSourceCpu: () => true },
    phase14qGroundCollision: {
      stepF4CpuZip, canF4CpuZipReturn: () => true, syncRealCpuFoot,
      canRejoinF4WholeProjection: () => true, sourceFootSupport: vi.fn(support), moveF4WholeDrop,
    },
    navigation: { auditNavMeshProjection: vi.fn(projection), addAgent: vi.fn(() => agent), removeAgent: vi.fn() },
    f4ZipRuns: new Map([[bot.id, { motion, canFire: false }]]), f4ZipRecovery: new Set(), f4Drops: new Map(),
    f4NaturalSpecial: { tick: () => tick, zipEnd }, b181CachedCombat: new Map(), stats: new PerformanceStats(),
    chooseCombatTarget: vi.fn(() => null),
  });
  const zipStep = () => cpu.tickF4CpuZip(bot, 1 / 60, Team.A, new Vec3(), true);
  const returnToFloor = () => {
    zipStep();
    expect(bot.position.x).toBeCloseTo(.18);
    tick++;
    zipStep();
    expect(motion.phase).toBe('ATTACHED');
    tick += 540; // fast-forward idle time; movement still uses its normal port and frame limits.
    zipStep();
    expect(motion.phase).toBe('RETURN');
    tick++;
    zipStep();
    expect(motion.phase).toBe('RETURNED');
  };
  const advanceRejoin = () => cpu.updateF4Drop(bot, 1 / 60);
  const physicalHit = () => (cpu as CpuAgentSystem).findNearestCombatHit(
    new Vec3(0, .67, -2), new Vec3(0, .67, 2), Team.A);
  return { world, floor, cpu, bot, agent, moveF4WholeDrop, zipEnd, advanceRejoin, returnToFloor, physicalHit };
}

it('keeps an already active ZIP user hittable, but permits no new CPU action until staged rejoin completes', () => {
  const t = fixture();
  try {
    t.returnToFloor();
    expect(t.bot.mobilityState).toBe('FIRST_DROP_REJOIN');
    expect(t.cpu.sourceCpuMayStartActions(t.bot)).toBe(false);
    expect(t.zipEnd).toHaveBeenCalledTimes(1);
    expect(t.cpu.navigation.addAgent).toHaveBeenCalledExactlyOnceWith(new Vec3());
    expect(t.agent.resetMoveTarget).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 2; ++i) {
      expect(t.advanceRejoin()).toBe(true);
      expect(t.cpu.sourceCpuMayStartActions(t.bot)).toBe(false);
      const hit = t.physicalHit();
      expect(hit?.botId).toBe(t.bot.id);
      expect((t.cpu as CpuAgentSystem).applyProjectileHit(hit!, 10, 'HUMAN')?.realHpLoss).toBe(10);
    }
    expect(t.bot.hp).toBe(80);
    expect(t.advanceRejoin()).toBe(true);
    expect(t.bot.mobilityState).toBe('GROUND');
    expect(t.cpu.sourceCpuMayStartActions(t.bot)).toBe(true);
    expect(t.cpu.f4ZipRecovery.size).toBe(0);
    expect(t.cpu.f4Drops.size).toBe(0);
    expect(t.bot.position).toEqual(new Vec3());
    expect(t.moveF4WholeDrop).not.toHaveBeenCalled();
  } finally { t.world.free(); }
});

it('does not expose an initial-spawn CPU or preserve attack admission on renewed physical support failure', () => {
  const t = fixture();
  try {
    t.returnToFloor();
    t.cpu.f4ZipRecovery.delete(t.bot.id); // model an ordinary staged spawn which never had combat admission.
    expect(t.physicalHit()).toBeNull();
    expect(t.cpu.sourceCpuMayStartActions(t.bot)).toBe(false);
    t.cpu.f4ZipRecovery.add(t.bot.id);
    expect(t.advanceRejoin()).toBe(true);
    t.world.removeCollider(t.floor, false);
    t.world.step();
    expect(t.advanceRejoin()).toBe(true);
    expect(t.cpu.navigation.removeAgent).toHaveBeenCalledExactlyOnceWith(t.agent);
    expect(t.bot.mobilityState).toBe('FIRST_DROP_FALL');
    expect(t.cpu.sourceCpuMayStartActions(t.bot)).toBe(false);
    expect(t.bot.position).toEqual(new Vec3());
  } finally { t.world.free(); }
});


it('does not blink invulnerable if a denied ZIP path has to land through the ordinary physical drop recovery', () => {
  const t = fixture();
  try {
    // Reject only direct ZIP-to-Crowd handoff. The ordinary KCC-managed drop
    // still finds its independently checked, exact same physical foot.
    t.cpu.phase14qGroundCollision.canRejoinF4WholeProjection = () => false;
    t.returnToFloor();
    expect(t.bot.mobilityState).toBe('FIRST_DROP_FALL');
    expect(t.cpu.sourceCpuMayStartActions(t.bot)).toBe(false);
    expect(t.physicalHit()?.botId).toBe(t.bot.id);
    expect(t.cpu.navigation.addAgent).not.toHaveBeenCalled();
    t.moveF4WholeDrop.mockImplementation(() => ({ foot: t.bot.position.clone(), grounded: true }));
    expect(t.advanceRejoin()).toBe(true);
    expect(t.bot.mobilityState).toBe('FIRST_DROP_REJOIN');
    expect(t.cpu.sourceCpuMayStartActions(t.bot)).toBe(false);
    const hit = t.physicalHit();
    expect(hit?.botId).toBe(t.bot.id);
    expect((t.cpu as CpuAgentSystem).applyProjectileHit(hit!, 10, 'HUMAN')?.hpAfter).toBe(90);
    expect(t.moveF4WholeDrop).toHaveBeenCalledExactlyOnceWith(t.bot.id, t.bot.position,
      { x: 0, y: expect.any(Number), z: 0 });
  } finally { t.world.free(); }
});
