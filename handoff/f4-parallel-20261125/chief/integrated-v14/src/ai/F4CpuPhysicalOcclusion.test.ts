import {beforeAll,expect,it} from 'vitest';
import RAPIER from '@dimforge/rapier3d-compat';
import {chooseF4PhysicalSight,reuseF4PhysicalSight} from './F4CpuAttackPolicy.mjs';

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
