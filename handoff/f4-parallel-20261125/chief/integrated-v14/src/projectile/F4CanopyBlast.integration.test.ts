import RAPIER from '@dimforge/rapier3d-compat';
import { Entity, Vec3 } from 'playcanvas';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { PlayerResources } from '../combat/PlayerResources';
import { PerformanceStats } from '../core/PerformanceStats';
import { Team } from '../ink/types';
import { CANOPY_HP, CANOPY_OPEN_DELAY, F4CanopySystem } from './F4Canopy';
import { ProjectileSystem } from './ProjectileSystem';

beforeAll(async()=>{await RAPIER.init();});
afterEach(()=>vi.restoreAllMocks());

function setup(){
 const world=new RAPIER.World({x:0,y:0,z:0});
 vi.spyOn(Entity.prototype,'addComponent').mockImplementation(()=>null as never);
 const app={root:new Entity('canopy-blast-native-fixture')};
 const physics={
  hasF4WholeResearchTrimesh:true,castStageInkBox:()=>null,
  castStageSegment:(from:Vec3,to:Vec3)=>{
   const dir=to.clone().sub(from),length=dir.length();
   if(length<=1e-8)return null;
   const hit=world.castRay(new RAPIER.Ray(from,dir.normalize()),length,true);
   return hit&&{distance:hit.timeOfImpact,point:from.clone().add(dir.mulScalar(hit.timeOfImpact))};
  },
 };
 const stats=new PerformanceStats(),resources=new PlayerResources(stats);
 const canopies=new F4CanopySystem(app as never,physics as never,()=>null as never);
 const body=new Vec3(0,.68,0);
 const canopy=canopies.equip('human',Team.A);
 canopies.noteShot(canopy,0);
 const pay=vi.fn(()=>true);
 canopies.step(canopy,CANOPY_OPEN_DELAY,body,new Vec3(1,0,0),true,pay);
 expect(pay).toHaveBeenCalledOnce();
 expect(canopy.phase).toBe('OPEN');
 const cue=vi.fn();
 const state={physics,stats,resources,canopies,b367NativeFrame:30,
  nativeSourceHumanPhysicalMode:()=> 'HUMAN',
  currentHumanDamageable:false,currentHumanTeam:Team.A,
  currentHumanPosition:body,currentHumanGuarding:false,
  cpuAgents:{applyAreaDamage:vi.fn()},combatTargets:{applyAreaDamage:vi.fn()},
  feedback:{confirmedNativeHumanDamage:cue}};
 const system=Object.assign(Object.create(ProjectileSystem.prototype),state) as ProjectileSystem;
 return {world,canopy,canopies,resources,system,stats,cue,
  setHuman:(value:boolean)=>Object.assign(system,{currentHumanDamageable:value}),
  close:()=>{canopies.reset();app.root.destroy();world.free();}};
}

it('a native blast hits the canopy edge even when its center and all actors are outside the blast',()=>{
 const f=setup();
 try{
  const origin=new Vec3(.50,.84,-1.10);
  expect(origin.distance(f.canopy.center)).toBeGreaterThan(.45);
  f.system.applyF4SubBlast(origin,Team.B,.45,30,{radius:.40,damage:70},'B1','pulse-bomb');
  expect(f.canopy.hp).toBe(CANOPY_HP-70);
  expect(f.stats.playerWeaponGuardBlocks).toBe(1);
  expect(f.resources.currentHp).toBe(100);
 }finally{f.close();}
});

it.each(['far-band','out-of-range','friendly','solid-covered'] as const)(
 'native canopy blast obeys physical outer band, team and stage authority (%s)',scenario=>{
 const f=setup();
 try{
  const from=new Vec3(2,.84,0);
  if(scenario==='solid-covered')f.world.createCollider(
   RAPIER.ColliderDesc.cuboid(.05,.70,.65).setTranslation(1.50,.84,0));
  f.world.step();
  f.system.applyF4SubBlast(from,scenario==='friendly'?Team.A:Team.B,
   scenario==='out-of-range'?.9:1.2,30,{radius:.40,damage:70},'B1','pulse-bomb');
  expect(f.canopy.hp).toBe(CANOPY_HP-(scenario==='far-band'?30:0));
  expect(f.stats.playerWeaponGuardBlocks).toBe(scenario==='far-band'?1:0);
 }finally{f.close();}
});

it('a breaking near blast only charges the shield once and cannot leak to its protected body',()=>{
 const f=setup();
 try{
  f.canopies.hit(f.canopy,CANOPY_HP-40,20);
  f.setHuman(true);
  f.system.applyF4SubBlast(new Vec3(1.40,.84,0),Team.B,2,30,
   {radius:.70,damage:70},'B1','pulse-bomb');
  expect(f.canopy.phase).toBe('BROKEN');
  expect(f.canopy.hp).toBe(0);
  expect(f.stats.playerWeaponGuardBlocks).toBe(1);
  expect(f.resources.currentHp).toBe(100);
  expect(f.cue).not.toHaveBeenCalled();
 }finally{f.close();}
});

it('the nearer enemy canopy absorbs the blast once without penetrating a farther canopy',()=>{
 const f=setup();
 try{
  const nearer=f.canopies.equip('A1',Team.A);
  f.canopies.noteShot(nearer,0);
  f.canopies.step(nearer,CANOPY_OPEN_DELAY,new Vec3(.38,.68,0),new Vec3(1,0,0),true,()=>true);
  expect(nearer.phase).toBe('OPEN');
  f.canopies.hit(nearer,CANOPY_HP-20,20);
  f.system.applyF4SubBlast(new Vec3(2,.84,0),Team.B,1.30,30,
   {radius:.40,damage:70},'B1','pulse-bomb');
  expect(nearer.phase).toBe('BROKEN');
  expect(f.canopy.hp).toBe(CANOPY_HP);
  expect(f.stats.cpuWeaponGuardBlocks).toBe(1);
  expect(f.stats.playerWeaponGuardBlocks).toBe(0);
 }finally{f.close();}
});

it('a narrow post covering the closest point does not protect the exposed wings of the shield',()=>{
 const f=setup();
 try{
  const from=new Vec3(2,.84,0);
  f.world.createCollider(RAPIER.ColliderDesc.cuboid(.045,.70,.10).setTranslation(1.5,.84,0));
  f.world.step();
  // Only the center ray is obstructed. A lateral contact is still
  // inside the near band, not a reason to emit another blast.
  f.system.applyF4SubBlast(from,Team.B,1.4,30,{radius:1.18,damage:70},'B1','pulse-bomb');
  expect(f.canopy.hp).toBe(CANOPY_HP-70);
  expect(f.stats.playerWeaponGuardBlocks).toBe(1);
 }finally{f.close();}
});
