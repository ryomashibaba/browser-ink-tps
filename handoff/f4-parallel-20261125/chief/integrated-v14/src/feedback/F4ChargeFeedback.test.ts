import { Vec3 } from 'playcanvas';
import { expect, it, vi } from 'vitest';
import { Team } from '../ink/types';
import { weaponProfile, type F4HeldChargeStage } from '../weapons/WeaponCatalog';
import { GameFeedback } from './GameFeedback';

it('only sounds authentic charge milestones once per hold, not an early fractional full or a cancellation', () => {
  const tone = vi.fn(), fx = vi.fn();
  const game = Object.assign(Object.create(GameFeedback.prototype), {
    chargeCore: {}, chargeDots: [], chargeBars: [],
    updateSplatlingCharge: vi.fn(), spawnFx: fx, playTone: tone
  }) as GameFeedback;
  const rotor=weaponProfile('rotor-splatling',true);
  const tick=(ratio:number,stage:F4HeldChargeStage|null)=>
    game.updateChargeVisual(rotor,Team.A,new Vec3(0,1,0),new Vec3(0,0,1),ratio,stage!==null,undefined,stage);

  tick(.08,'WINDUP');
  tick(.48,'PARTIAL');
  expect(tone).not.toHaveBeenCalled();
  tick(2/3,'FIRST');
  tick(.9967,'FIRST');
  expect(tone).toHaveBeenCalledOnce();
  expect(tone.mock.calls[0]?.[0]).toBe(620*rotor.audioPitch);
  tick(1,'FULL');
  tick(1,'FULL');
  expect(tone).toHaveBeenCalledTimes(2);
  expect(tone.mock.calls[1]?.[0]).toBe(820*rotor.audioPitch);
  expect(tone.mock.calls[1]?.[5]).toBe(1);
  expect(fx).toHaveBeenCalledTimes(2);
  tick(0,null);
  expect(tone).toHaveBeenCalledTimes(2);
  tick(.669,'FIRST');
  expect(tone).toHaveBeenCalledTimes(3);
});
