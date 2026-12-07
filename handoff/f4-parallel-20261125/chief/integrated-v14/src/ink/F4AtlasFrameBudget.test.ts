import { describe, expect, it } from 'vitest';
import { drainInkBrushBatch } from '../core/InkBrushHotPath';
import { drainF4AtlasFrame, F4_ATLAS_FRAME_QUADS } from './F4AtlasFrameBudget';

type Brush = { event: string; paintableRuns: readonly number[] };
function atlas(source: Brush[], maxEvents = 128) {
  const queue = source.slice();
  const drawn: [string, number][] = [];
  const budgets: number[] = [];
  return {
    get pending() { return queue.length; },
    drawn, budgets,
    flush(quads: number) {
      budgets.push(quads);
      const { batch, consumedQuads } = drainInkBrushBatch(queue, maxEvents, quads);
      for (const { event, paintableRuns } of batch)
        drawn.push(...paintableRuns.map((run): [string, number] => [event, run]));
      return consumedQuads;
    }
  };
}
const consecutive = (n: number) => Array.from({ length: n }, (_, i) => i);

describe('F4 global ink render frame budget', () => {
  it('caps a simultaneous main, wall and two-floor burst without losing or reordering any authoritative paint', () => {
    const source = Object.freeze(consecutive(22_000));
    const make = () => atlas([
      { event: 'team-a', paintableRuns: source },
      { event: 'team-b-overwrite', paintableRuns: [4, 5] }
    ]);
    const atlases = [make(), make(), make(), make()];
    let offset = 0;
    let frames = 0;
    while (atlases.some(a => a.pending)) {
      const before = atlases.reduce((n, a) => n + a.drawn.length, 0);
      offset = drainF4AtlasFrame(atlases, offset);
      const actual = atlases.reduce((n, a) => n + a.drawn.length, 0) - before;
      expect(actual).toBeGreaterThan(0);
      expect(actual).toBeLessThanOrEqual(F4_ATLAS_FRAME_QUADS);
      if (++frames > 12) throw Error('atlas work was starved');
    }
    expect(atlases.map(a => a.drawn.length)).toEqual([22_002, 22_002, 22_002, 22_002]);
    for (const a of atlases) {
      expect(a.drawn.slice(0, 22_000).map(d => d[1])).toEqual(source);
      expect(a.drawn.slice(-2)).toEqual([['team-b-overwrite', 4], ['team-b-overwrite', 5]]);
    }
  });

  it('shares unused capacity, skips idle atlases, and rotates a saturated first frame', () => {
    const small = atlas([{ event: 'near', paintableRuns: [1, 2] }]);
    const large = atlas([{ event: 'long', paintableRuns: consecutive(80) }]);
    const empty = atlas([]);
    let offset = drainF4AtlasFrame([small, large, empty], 0, 10);
    expect(small.budgets).toEqual([5]);
    expect(large.budgets).toEqual([8]);
    expect(empty.budgets).toEqual([]);
    expect(offset).toBe(1);
    offset = drainF4AtlasFrame([small, large, empty], offset, 10);
    expect(offset).toBe(2);
    expect(large.budgets).toEqual([8, 10]);
  });

  it('starts each busy atlas in rotation when geometry permits only one atlas per frame', () => {
    const a = atlas([{ event: 'wall', paintableRuns: [1, 2, 3] }]);
    const b = atlas([{ event: 'floor', paintableRuns: [1, 2, 3] }]);
    let offset = drainF4AtlasFrame([a, b], 0, 1);
    expect([a.drawn.length, b.drawn.length]).toEqual([1, 0]);
    offset = drainF4AtlasFrame([a, b], offset, 1);
    expect([a.drawn.length, b.drawn.length]).toEqual([1, 1]);
    expect(offset).toBe(0);
  });
});

describe('F4 visual dispatch versus paint authority', () => {
  it('limits all visual pages through the product coordinator, without changing legacy flush behavior', async () => {
    const { PaintCoordinator } = await import('./PaintCoordinator');
    const { GameplayInkSystem } = await import('./GameplayInkSystem');
    const { PerformanceStats } = await import('../core/PerformanceStats');
    const { PaintSurface } = await import('./PaintSurface');
    const { PaintEventType, PaintSource, SurfaceFlags, Team } = await import('./types');
    const { Vec3 } = await import('playcanvas');
    const { vi } = await import('vitest');
    type Gpu = import('./GpuInkAtlas').GpuInkAtlas;
    const make = () => ({
      backlog: 100,
      queue: vi.fn(),
      flush: vi.fn((_events: number, quads = F4_ATLAS_FRAME_QUADS) => ({ quads, events: 0, buildMs: 0 })),
      enableF4FullCellRendering: vi.fn(),
      enableF4QueueOptimization: vi.fn()
    });
    const [main, wall, floor] = [make(), make(), make()];
    const ink = new GameplayInkSystem();
    const ground = new PaintSurface('source', new Vec3(),new Vec3(1,0,0), new Vec3(0,0,-1),
      3,3,1,SurfaceFlags.Paintable | SurfaceFlags.Floor,1);
    ink.registerSurface(ground);
    const coordinator = new PaintCoordinator(ink, main as unknown as Gpu, new PerformanceStats());
    coordinator.attachF4WallAtlas(wall as unknown as Gpu);
    coordinator.attachF4FloorAtlas(floor as unknown as Gpu, []);
    coordinator.flushInkVisualFrame(2048,16);
    expect(main.flush.mock.calls).toEqual([[2048]]);
    expect(wall.flush.mock.calls).toEqual([[16]]);
    expect(floor.flush.mock.calls).toEqual([[16]]);
    for (const a of [main,wall,floor]) a.flush.mockClear();
    coordinator.enableF4PlayablePaint();
    coordinator.enqueue({source:PaintSource.Human,team:Team.A,surfaceId:ground.id,centerU:1.5,centerV:1.5,
      radiusU:0.4,radiusV:0.4,angle:0,type:PaintEventType.Impact,strength:1,f4ExactContactCell:true});
    coordinator.processTick(9);
    const authority = Array.from(ground.ownerGrid);
    expect(authority[ground.index(1,1)]).toBe(Team.A);
    coordinator.flushInkVisualFrame(2048,16);
    const limits = [main,wall,floor].map(a => a.flush.mock.calls[0]?.[1] ?? 0);
    expect(limits.reduce((a,b) => a+b,0)).toBe(F4_ATLAS_FRAME_QUADS);
    expect(limits.every(n => n>0)).toBe(true);
    expect(Array.from(ground.ownerGrid)).toEqual(authority);
    expect(main.queue).toHaveBeenCalledTimes(1);
  });
});
