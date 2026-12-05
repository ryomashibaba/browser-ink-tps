import { afterEach, describe, expect, it, vi } from 'vitest';
import { UndertowF3PlayablePreviewApp } from './UndertowF3PlayablePreviewApp';

function respawnHud() {
  const canvas = {};
  const document = { pointerLockElement: canvas as object | null };
  vi.stubGlobal('document', document);
  const confirmation = { hidden: true, textContent: '' };
  const crosshair = { hidden: false };
  const stats = { humanCpuDirectHits: 0, humanCpuDirectSplats: 0 };
  let splats = 0;
  const clock = { tick: 240 };
  const app = Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype) as {
    refreshF4CombatReticle(): void;
  }, {
    canvas, crosshair, clock, stats,
    f4ResearchMode: true,
    b203FullRound: true,
    f4ProvisionalTurfRequested: true,
    f4SpecialProbe: false,
    matchState: 'PLAYING',
    paused: false,
    stopReason: null,
    resources: { currentHp: 0 },
    f4ReticleHits: 0,
    f4ReticleSplats: 0,
    f4ReticleHitTick: -Infinity,
    f4ReticleSplatTick: -Infinity,
    f4CombatConfirmation: confirmation,
    b243AimLineNotice: { style: {} },
    b167CombatNotice: {},
    player: {},
    playerCameraEntity: { camera: null },
    twinCometsReticles: [],
    projectiles: { currentPlayerWeapon: {}, f4HumanAreaHitCount: () => 0 },
    cpu: { f4HumanAttributedSplatCount: () => splats },
  });
  const trade = () => {
    stats.humanCpuDirectHits++;
    stats.humanCpuDirectSplats++;
    splats++;
    app.refreshF4CombatReticle();
  };
  return { app, clock, confirmation, crosshair, document, stats, trade };
}

afterEach(() => vi.unstubAllGlobals());

describe('F4 live Turf combat confirmation', () => {
  it('shows the actual enemy splat during the respawn countdown', () => {
    const { app, clock, confirmation, crosshair, trade } = respawnHud();
    app.refreshF4CombatReticle();
    expect(confirmation.hidden).toBe(true);

    trade();
    expect(confirmation).toEqual({ hidden: false, textContent: 'ENEMY SPLATTED' });
    expect(crosshair.hidden).toBe(true);

    clock.tick += 54;
    app.refreshF4CombatReticle();
    expect(confirmation).toEqual({ hidden: true, textContent: '' });
  });

  it('shows the latest native hit after a previous splat without replaying the old result', () => {
    const { app, clock, stats, confirmation, trade } = respawnHud();
    trade();
    clock.tick += 7;
    stats.humanCpuDirectHits++;
    app.refreshF4CombatReticle();
    expect(confirmation).toEqual({ hidden: false, textContent: 'HIT' });

    clock.tick += 27;
    app.refreshF4CombatReticle();
    expect(confirmation).toEqual({ hidden: true, textContent: '' });

    // A hit and a splat in the same fixed tick are one stronger result.
    trade();
    expect(confirmation).toEqual({ hidden: false, textContent: 'ENEMY SPLATTED' });
  });
  it('clears the confirmation on lock loss without replaying it on resume', () => {
    const { app, confirmation, document, trade } = respawnHud();
    trade();
    document.pointerLockElement = null;
    app.refreshF4CombatReticle();
    expect(confirmation.hidden).toBe(true);

    document.pointerLockElement = app.canvas;
    app.refreshF4CombatReticle();
    expect(confirmation.hidden).toBe(true);
  });
});
