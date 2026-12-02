import {describe,expect,it,vi} from 'vitest';
import {Vec3} from 'playcanvas';
import {CpuAgentSystem} from './CpuAgentSystem';
import {chooseRailRelease} from './F4CpuAttackPolicy.mjs';
import {railCharge,weaponProfile} from '../weapons/WeaponCatalog';

const profile=weaponProfile('rail-charger',true);
const tick=1/60;
const simulate=(ink:number,distance:number,recentlyHit=false)=>{
 let heldSeconds=0;
 let releases:ReturnType<typeof chooseRailRelease>[]=[];
 for(let frame=0;frame<90;frame++){
  const result=chooseRailRelease({heldSeconds,dt:tick,fullSeconds:profile.chargeSeconds,
   minSeconds:profile.minChargeSeconds,distance,ink,recentlyHit},railCharge);
  heldSeconds=result.heldSeconds;
  if(result.releaseFraction!==null){releases.push(result);break;}
 }
 return releases[0]??null;
};

describe('F4 Rail CPU paid partial-charge decisions',()=>{
 it('charges to the last affordable simulation tick instead of releasing the first reachable weak shot',()=>{
  const shot=simulate(12,12);
  expect(shot).not.toBeNull();
  const f=shot!.releaseFraction!;
  expect(f).toBeCloseTo(37/60);
  expect(shot!.heldSeconds).toBeCloseTo(f*profile.chargeSeconds);
  expect(railCharge(f).inkCost).toBeLessThanOrEqual(12);
  expect(railCharge(f+tick).inkCost).toBeGreaterThan(12);
  expect(railCharge(f).range).toBeGreaterThanOrEqual(12);
 });
 it('retains the full shot and existing quick release under close pressure',()=>{
  expect(simulate(24,19)?.releaseFraction).toBeCloseTo(1);
  expect(simulate(12,4)?.releaseFraction).toBeCloseTo(.35);
  expect(simulate(12,10,true)?.releaseFraction).toBeCloseTo(.35);
 });
 it('can use its last affordable shot under pressure before the preferred quick-charge threshold',()=>{
  const shot=simulate(7,4);
  expect(shot?.releaseFraction).toBeCloseTo(18/60);
  expect(railCharge(shot!.releaseFraction!).inkCost).toBeLessThanOrEqual(7);
 });
 it('never releases an unaffordable or out-of-range shot or rolls back earned charge',()=>{
  expect(simulate(3,4)).toBeNull();
  expect(simulate(12,20)).toBeNull();
  expect(simulate(50,25)).toBeNull();
  expect(chooseRailRelease({heldSeconds:.6,dt:tick,fullSeconds:1,
   minSeconds:profile.minChargeSeconds,ink:7,distance:4,recentlyHit:false},railCharge))
   .toEqual({heldSeconds:0,releaseFraction:null});
 });
});

it('queues only the earned fraction on the native CPU charger update',()=>{
 const system=Object.create(CpuAgentSystem.prototype);
 system.f4WholeNavigation=true;
 system.cpuTargetInRange=()=>true;
 system.queueCpuWeaponRequest=vi.fn(()=>true);
 system.b181NativeFrame=0;
 const bot={position:new Vec3(0,0,0),weaponChargeSeconds:0,fireRemaining:0,
  ink:12,b213ActualHitTick:-1};
 const target=new Vec3(12,1,0);
 for(let i=0;i<36;i++)system.updateCpuCharger(bot,profile,target,tick,false);
 expect(system.queueCpuWeaponRequest).not.toHaveBeenCalled();
 system.updateCpuCharger(bot,profile,target,tick,false);
 expect(system.queueCpuWeaponRequest).toHaveBeenCalledTimes(1);
 const call=system.queueCpuWeaponRequest.mock.calls[0];
 expect(call[0]).toBe(bot);
 expect(call[1]).toBe(target);
 expect(call[2]).toBeCloseTo(37/60);
 expect(call[3]).toBe('PROJECTILE');
 expect(call[5]).toBe(false);
 expect(bot.weaponChargeSeconds).toBe(0);
 expect(bot.fireRemaining).toBe(profile.fireIntervalSeconds);
});
