import {beforeAll,expect,it} from 'vitest';
import RAPIER from '@dimforge/rapier3d-compat';
import {chooseF4PhysicalSight,reuseF4PhysicalSight,chooseF4CachedUrgentHandoff} from './F4CpuAttackPolicy.mjs';

beforeAll(async()=>{await RAPIER.init();});

it('keeps real Rapier cover authoritative for close sight, stale cache and the longer fallback',()=>{
 const world=new RAPIER.World({x:0,y:0,z:0});
 try{
  const origin={x:0,y:0,z:0};
  const closeCovered={x:1.8,y:1.4,z:0};
  const longer={...closeCovered,y:1.79};
  const nearer={x:-2.33,y:0,z:0};
  const opponent={id:'upper',body:longer,alternateHitPoints:[closeCovered,{...closeCovered}]};
  const exposed={id:'near',body:nearer};
  const candidates=[opponent,exposed];
  const tactics={weaponClass:'CHARGER',retainedTarget:opponent.id};
  const range=16;
  const blocked=(from:typeof origin,to:typeof origin)=>{
   const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z;
   const length=Math.hypot(x,y,z);
   return world.castRay(new RAPIER.Ray(from,{x:x/length,y:y/length,z:z/length}),length,true)!==null;
  };
  world.createCollider(RAPIER.ColliderDesc.cuboid(.035,.055,.20).setTranslation(.90,.70,0));
  world.step();
  expect(blocked(origin,closeCovered)).toBe(true);
  expect(blocked(origin,longer)).toBe(false);
  expect(blocked(origin,nearer)).toBe(false);
  const cached={origin,target:longer,frame:100,actorId:opponent.id};
  expect(reuseF4PhysicalSight(cached,101,origin,candidates,range,tactics)).toBeNull();
  expect(chooseF4PhysicalSight(origin,candidates,blocked,opponent.id,range,range,tactics))
   .toEqual({actorId:exposed.id,target:nearer,rays:2,coverRejects:1});

  world.createCollider(RAPIER.ColliderDesc.cuboid(.05,.3,.3).setTranslation(-1,0,0));
  world.step();
  expect(blocked(origin,nearer)).toBe(true);
  expect(chooseF4PhysicalSight(origin,candidates,blocked,opponent.id,range,range,tactics))
   .toEqual({actorId:opponent.id,target:longer,rays:3,coverRejects:2});
 }finally{world.free();}
});

it('tries the closest exposed hit-volume point, not a covered center’s worse alternate',()=>{
 const world=new RAPIER.World({x:0,y:0,z:0});
 try{
  const origin={x:0,y:0,z:0};
  const blockedChest={x:1.8,y:1.30,z:0};
  const exposedShoulder={...blockedChest,y:1.55};
  const exposedOpponent={x:-2.3,y:0,z:0};
  world.createCollider(RAPIER.ColliderDesc.cuboid(.022,.025,.20).setTranslation(.9,.65,0));
  world.step();
  const hits=(from:typeof origin,to:typeof origin)=>{
   const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z,d=Math.hypot(x,y,z);
   return world.castRay(new RAPIER.Ray(from,{x:x/d,y:y/d,z:z/d}),d,true)!==null;
  };
  expect(hits(origin,blockedChest)).toBe(true);
  expect(hits(origin,exposedShoulder)).toBe(false);
  expect(hits(origin,exposedOpponent)).toBe(false);
  const a={id:'upper',body:blockedChest,alternateHitPoints:[exposedShoulder]};
  const b={id:'near',body:exposedOpponent};
  const tactics={weaponClass:'CHARGER',retainedTarget:a.id,allyTargets:[a.id]};
  expect(chooseF4PhysicalSight(origin,[a,b],hits,a.id,16,16,tactics))
   .toEqual({actorId:b.id,target:exposedOpponent,rays:2,coverRejects:1});
  world.createCollider(RAPIER.ColliderDesc.cuboid(.03,.3,.20).setTranslation(-.9,0,0));
  world.step();
  expect(chooseF4PhysicalSight(origin,[a,b],hits,b.id,16,16,tactics))
   .toEqual({actorId:a.id,target:exposedShoulder,rays:3,coverRejects:2});
 }finally{world.free();}
});

it('switches a cached close incumbent to a much nearer exposed enemy without rescanning stable cover every frame',()=>{
 const world=new RAPIER.World({x:0,y:0,z:0});
 try{
  const origin={x:0,y:0,z:0};
  const incumbent={x:0,y:0,z:2.1};
  const nearby={id:'rival',body:{x:.8,y:0,z:0}};
  const same={id:'incumbent',body:incumbent};
  const farther={id:'marginal',body:{x:0,y:0,z:2}};
  const state={origin,incumbent,incumbentId:same.id,candidates:[same,nearby,farther],reach:16,
    tactics:{weaponClass:'CHARGER'},frame:101};
  let stageRays=0;
  const hits=(from:typeof origin,to:typeof origin)=>{
   stageRays++;
   const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z,d=Math.hypot(x,y,z);
   return world.castRay(new RAPIER.Ray(from,{x:x/d,y:y/d,z:z/d}),d,true)!==null;
  };
  const wall=world.createCollider(RAPIER.ColliderDesc.cuboid(.02,.3,.15).setTranslation(.4,0,0));
  world.step();
  const first=chooseF4CachedUrgentHandoff(state,hits);
  expect(first.selection).toBeNull();
  expect(stageRays).toBe(1);
  const reused=chooseF4CachedUrgentHandoff({...state,frame:102},hits,first.cover);
  expect(reused.selection).toBeNull();
  expect(stageRays).toBe(1);
  const moved={...nearby,body:{...nearby.body,z:.4}};
  const spotted=chooseF4CachedUrgentHandoff({...state,frame:102,candidates:[same,moved,farther]},hits,reused.cover);
  expect(spotted.selection).toEqual({actorId:nearby.id,target:moved.body});
  expect(stageRays).toBe(2);
  world.removeCollider(wall,true);
  world.step();
  const reconsidered=chooseF4CachedUrgentHandoff({...state,frame:104},hits,first.cover);
  expect(reconsidered.selection).toEqual({actorId:nearby.id,target:nearby.body});
  expect(stageRays).toBe(3);
 }finally{world.free();}
});

it('caps extra cached-urgency casts against moving cover while checking later candidates when proof can be reused',()=>{
 const origin={x:0,y:0,z:0}, incumbent={x:0,y:0,z:2.1};
 const rivals=Array.from({length:7},(_,idx)=>({id:'r'+idx,body:{x:.5+.1*idx,y:0,z:0}}));
 const state={origin,incumbent,incumbentId:'old',candidates:rivals,reach:16,
   tactics:{weaponClass:'CHARGER'},frame:200};
 const last=rivals.at(-1)!;
 const blocked=(_from:typeof origin,to:typeof origin)=>to!==last.body;
 const first=chooseF4CachedUrgentHandoff(state,blocked);
 expect(first.rays).toBe(4);
 expect(first.selection).toBeNull();
 const same=chooseF4CachedUrgentHandoff({...state,frame:201},blocked,first.cover);
 expect(same.rays).toBe(3);
 expect(same.selection?.actorId).toBe(last.id);
 const moved=rivals.map(c=>({...c, body:{...c.body,z:.0001}}));
 const allCovered=chooseF4CachedUrgentHandoff({...state,frame:201,candidates:moved},()=>true,first.cover);
 expect(allCovered.rays).toBe(4);
 expect(allCovered.selection).toBeNull();
});

import { reachablePreference as reachableF4Retaliation } from './F4CpuAttackPolicy.mjs';

it('an exposed legal shoulder keeps retaliation only inside its actual 3D reach',()=>{
  const origin={x:0,y:0,z:0};
  const shoulder={x:8,y:5.7,z:0};
  const hostile={id:'hostile',body:{x:8,y:6.1,z:0},alternateHitPoints:[shoulder]};
  const lane={id:'lane',body:{x:8.4,y:0,z:0}};
  const tactics={weaponClass:'SHOOTER'};
  const targets=[hostile,lane];
  expect(reachableF4Retaliation(origin,targets,'hostile',10)).toBe('hostile');
  const exposed=chooseF4PhysicalSight(origin,targets,()=>false,'hostile',10,10,tactics);
  expect(exposed.actorId).toBe('hostile');
  expect(exposed.target).toEqual(shoulder);
  const covered=chooseF4PhysicalSight(origin,targets,(_o,p)=>p.y>5,'hostile',10,10,tactics);
  expect(covered.actorId).toBe('lane');
  expect(covered.coverRejects).toBe(1);
  expect(chooseF4PhysicalSight(origin,targets,()=>false,'hostile',10,9.8,tactics).actorId).toBe('lane');
  expect(reachableF4Retaliation(origin,[{...hostile,alternateHitPoints:[{...shoulder,x:7.9}]}],'hostile',10)).toBeNull();
});

it('does not transfer retaliation from a covered within-band shoulder to its clear out-of-band center',()=>{
 const world=new RAPIER.World({x:0,y:0,z:0});
 try{
  const origin={x:0,y:0,z:0};
  const center={x:8,y:6.1,z:0}, shoulder={x:8,y:5.72,z:0};
  const hostile={id:'attacker',body:center,alternateHitPoints:[shoulder]};
  const lane={id:'lane',body:{x:-8.9,y:0,z:0}};
  const wall=world.createCollider(RAPIER.ColliderDesc.cuboid(.02,.03,.1).setTranslation(4,2.86,0));
  world.step();
  const casts:typeof origin[]=[];
  const blocked=(from:typeof origin,to:typeof origin)=>{
   casts.push(to);
   const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z,d=Math.hypot(x,y,z);
   return world.castRay(new RAPIER.Ray(from,{x:x/d,y:y/d,z:z/d}),d,true)!==null;
  };
  expect(chooseF4PhysicalSight(origin,[hostile,lane],blocked,hostile.id,12,10,{weaponClass:'SHOOTER'}))
   .toEqual({actorId:lane.id,target:lane.body,rays:2,coverRejects:1});
  expect(casts).toEqual([shoulder,lane.body]);
  expect(chooseF4PhysicalSight(origin,[hostile],blocked,hostile.id,12,10,{weaponClass:'SHOOTER'}))
   .toEqual({actorId:hostile.id,target:center,rays:2,coverRejects:1});
  world.removeCollider(wall,true);
  world.step();
  expect(chooseF4PhysicalSight(origin,[hostile,lane],blocked,hostile.id,12,10,{weaponClass:'SHOOTER'}).target)
   .toEqual(shoulder);
 }finally{world.free();}
});

it('ranks the actually visible charger lane instead of lending the covered chest ideal range to its shoulder',()=>{
 const world=new RAPIER.World({x:0,y:0,z:0});
 try {
  const origin={x:0,y:0,z:0};
  const center={x:8,y:5.1,z:0}, alternate={x:8,y:5.48,z:0}, lane={x:0,y:0,z:-9.6};
  const targets=[{id:'on-ledge',body:center,alternateHitPoints:[alternate]},{id:'open-lane',body:lane}];
  const wall=world.createCollider(RAPIER.ColliderDesc.cuboid(.02,.035,.1).setTranslation(4,2.55,0));
  world.step();
  const casts:typeof origin[]=[];
  const blocked=(from:typeof origin,to:typeof origin)=>{
   casts.push(to);
   const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z,d=Math.hypot(x,y,z);
   return world.castRay(new RAPIER.Ray(from,{x:x/d,y:y/d,z:z/d}),d,true)!==null;
  };
  const select=(options=targets)=>chooseF4PhysicalSight(origin,options,blocked,null,12,12,{weaponClass:'CHARGER'});
  expect(select()).toEqual({actorId:'open-lane',target:lane,rays:2,coverRejects:1});
  expect(casts).toEqual([center,lane]);
  expect(select([targets[0]!]).target).toEqual(alternate);
  world.removeCollider(wall,true);
  world.step();
  expect(select().target).toEqual(center);
 } finally {world.free();}
});

it('keeps a ray-verified distant lane through stable near cover, then immediately selects a newly exposed urgent point',()=>{
 const world=new RAPIER.World({x:0,y:0,z:0});
 try {
  const origin={x:0,y:0,z:0}, incumbent={x:0,y:0,z:8};
  const close={id:'near',body:{x:.8,y:0,z:0},alternateHitPoints:[{x:.8,y:.38,z:0}]};
  const candidates=[{id:'old',body:incumbent},close];
  const tactics={weaponClass:'CHARGER'};
  const state={origin,incumbent,incumbentId:'old',candidates,reach:16,tactics,frame:501};
  const cached={actorId:'old',target:incumbent,frame:500,origin};
  const wall=world.createCollider(RAPIER.ColliderDesc.cuboid(.03,.5,.12).setTranslation(.4,0,0));
  world.step();
  const blocked=(from:typeof origin,to:typeof origin)=>{
   const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z,d=Math.hypot(x,y,z);
   return world.castRay(new RAPIER.Ray(from,{x:x/d,y:y/d,z:z/d}),d,true)!==null;
  };
  expect(reuseF4PhysicalSight(cached,501,origin,candidates,16,tactics)).toBeNull();
  expect(reuseF4PhysicalSight(cached,501,origin,candidates,16,tactics,true)).toEqual(incumbent);
  expect(blocked(origin,incumbent)).toBe(false); // caller must ray-check incumbent
  const initial=chooseF4CachedUrgentHandoff(state,blocked);
  expect(initial).toMatchObject({selection:null,rays:2,coverRejects:2});
  expect(chooseF4CachedUrgentHandoff({...state,frame:502},blocked,initial.cover))
    .toMatchObject({selection:null,rays:0,coverRejects:0});
  const moved={id:'near',body:{x:.8,y:0,z:.4}};
  expect(chooseF4CachedUrgentHandoff({...state,frame:502,candidates:[candidates[0]!,moved]},blocked,initial.cover))
    .toMatchObject({selection:{actorId:'near',target:moved.body},rays:1});
  world.removeCollider(wall,true);
  world.step();
  expect(chooseF4CachedUrgentHandoff({...state,frame:504},blocked,initial.cover))
    .toMatchObject({selection:{actorId:'near',target:close.body},rays:1});
 }finally{world.free();}
});

it('checks all covered urgent lanes before retaining a distant incumbent',()=>{
 const origin={x:0,y:0,z:0}, incumbent={x:0,y:0,z:8};
 const candidates=Array.from({length:7},(_,i)=>({id:'r'+i,body:{x:.5+.1*i,y:0,z:0}}));
 const last=candidates.at(-1)!;
 const result=chooseF4CachedUrgentHandoff({
  origin,incumbent,incumbentId:'old',candidates,reach:16,tactics:{weaponClass:'CHARGER'},frame:700
 },(_from,to)=>to!==last.body);
 expect(result).toMatchObject({selection:{actorId:last.id,target:last.body},rays:7,coverRejects:6});
});
