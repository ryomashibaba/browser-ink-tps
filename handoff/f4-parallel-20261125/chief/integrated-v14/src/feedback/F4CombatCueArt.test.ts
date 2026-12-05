import {describe,it,expect,vi} from 'vitest';
import {Vec3} from 'playcanvas';
import {Team} from '../ink/types';
import type {WeaponProfile} from '../weapons/WeaponCatalog';
import {GameFeedback} from './GameFeedback';
import {combatCueScale,chooseSlot} from './F4FeedbackMotion.mjs';

function harness(f4Presentation=true){
 const spawnFx=vi.fn<(...args:unknown[])=>void>(),spray=vi.fn(),playTone=vi.fn(()=>false);
 const feedback=Object.assign(Object.create(GameFeedback.prototype) as object,
  {f4Presentation,spawnFx,spray,playTone}) as unknown as GameFeedback;
 const at=new Vec3(1,2,3);
 const profile={fxScale:1,audioPitch:1,weaponClass:'SHOOTER'} as WeaponProfile;
 return {feedback,spawnFx,spray,playTone,at,profile};
}
describe('F4 confirmed combat cue art',()=>{
 it('uses a compact flash for native damage, never for terrain impact',()=>{
  const {feedback,spawnFx,at,profile}=harness();
  feedback.impact(Team.A,at,profile);
  expect(spawnFx.mock.calls.every(c=>c[4]!=='HIT'&&c[4]!=='SPLAT')).toBe(true);
  spawnFx.mockClear();
  feedback.confirmedHumanCpuDamage(Team.A,at,profile);
  expect(spawnFx).toHaveBeenNthCalledWith(1,Team.A,at,.15,.17,'HIT',4,true);
  expect(spawnFx).toHaveBeenCalledTimes(2);
  spawnFx.mockClear();
  for(const hp of [0,-1,NaN,Infinity])feedback.confirmedNativeHumanDamage(Team.B,at,hp);
  expect(spawnFx).not.toHaveBeenCalled();
  feedback.confirmedNativeHumanDamage(Team.B,at,65);
  expect(spawnFx).toHaveBeenNthCalledWith(1,Team.B,at,.15+.09,.18,'HIT',4);
 });
 it('distinguishes splat from respawn and preserves non-F4 visuals',()=>{
  const {feedback,spawnFx,at}=harness();
  feedback.splat(Team.B,at,true);
  expect(spawnFx).toHaveBeenNthCalledWith(1,Team.B,at,.36,.32,'SPLAT',4);
  spawnFx.mockClear();
  feedback.respawn(Team.B,at,true);
  expect(spawnFx).toHaveBeenNthCalledWith(1,Team.B,at,.22,.24,'BURST',4);
  const legacy=harness(false);legacy.feedback.confirmedHumanCpuDamage(Team.A,at,legacy.profile);
  expect(legacy.spawnFx).toHaveBeenNthCalledWith(1,Team.A,at,.18,.19,'BURST',4);
  legacy.spawnFx.mockClear();legacy.feedback.splat(Team.A,at);
  expect(legacy.spawnFx).toHaveBeenNthCalledWith(1,Team.A,at,.36,.32,'BURST',3);
 });
 it('peaks then contracts without requiring extra entities',()=>{
  for(const mode of ['HIT','SPLAT'] as const){
   const peak=mode==='HIT'?.18:.32;
   expect(combatCueScale(mode,peak,.3)[0]).toBeGreaterThan(combatCueScale(mode,0,.3)[0]);
   expect(combatCueScale(mode,.9,.3)[0]).toBeLessThan(combatCueScale(mode,peak,.3)[0]);
   expect(combatCueScale(mode,1,.3)).toEqual([0,0,0]);
   for(let i=0;i<=100;i++)expect(combatCueScale(mode,i/100,.3).every(v=>Number.isFinite(v)&&v>=0&&v<=.9)).toBe(true);
  }
  expect(chooseSlot([{ttl:.2,mode:'FUSE',priority:2},{ttl:.1,mode:'DROP',priority:0}],4)).toBe(1);
 });
});
