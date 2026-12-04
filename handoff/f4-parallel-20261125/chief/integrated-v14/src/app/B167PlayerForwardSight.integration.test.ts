import RAPIER from '@dimforge/rapier3d-compat';
import {beforeAll, expect, it, vi} from 'vitest';
import {sourceB167EnemyCombatCue,b167PlayerVisibleEnemyCue,type B167NativeCombatCueInput} from './B167NativeEnemyCombatCue';
beforeAll(async()=>{await RAPIER.init();});

it('PLAYER sights the forward visible enemy behind an unrelated covered nearest contact',()=>{
 const world=new RAPIER.World({x:0,y:0,z:0});
 try {
  const wall=world.createCollider(RAPIER.ColliderDesc.cuboid(.20,2,.2).setTranslation(.6,3,-2));
  world.step();
  const cast=vi.fn((from:readonly [number,number,number],to:readonly [number,number,number])=>{
   const delta=to.map((v,i)=>v-from[i]!);const length=Math.hypot(...delta);
   const ray=new RAPIER.Ray({x:from[0],y:from[1],z:from[2]},
    {x:delta[0]!/length,y:delta[1]!/length,z:delta[2]!/length});
   return world.castRay(ray,length,true)!==null;
  });
  const shared:B167NativeCombatCueInput={nativeTick:42,sourceStage:[25,17,26,0],matchState:'PLAYING',
   paused:false,stopReason:null,human:{body:[0,3.9,0],grounded:true,alive:true},aim:[0,0,-1],
   cpu:[{id:'B1',physicalFoot:[1.2,3.1,-4],rejoined:true,lifeState:'ACTIVE',hp:83},
        {id:'B2',physicalFoot:[-1.2,3.1,-8],rejoined:true,lifeState:'ACTIVE',hp:77}],
   stageRayBlocked:cast};
  expect(sourceB167EnemyCombatCue(shared)).toMatchObject({actorId:'B1',state:'ORIGINAL_STAGE_COVER'});
  const player={...shared,playerForwardSight:true,
   playerView:{origin:[0,4.08,0] as const,onScreen:()=>true}};
  const shown=sourceB167EnemyCombatCue(player);
  expect(shown).toMatchObject({actorId:'B2',state:'STAGE_RAY_CLEAR',nativeProjectileHitCertified:false});
  expect(b167PlayerVisibleEnemyCue(shown)?.label).not.toMatch(/B2|77|8\.1/);
  // When the fallback is not forward or within the supported height band, stay silent.
  expect(sourceB167EnemyCombatCue({...player,cpu:[shared.cpu[0]!,{...shared.cpu[1]!,physicalFoot:[-1.2,3.1,8]}]})).toBeNull();
  expect(sourceB167EnemyCombatCue({...player,cpu:[shared.cpu[0]!,{...shared.cpu[1]!,physicalFoot:[-1.2,8,-8]}]})).toBeNull();
  world.removeCollider(wall,false);world.step();
  expect(sourceB167EnemyCombatCue(player)).toMatchObject({actorId:'B1',state:'STAGE_RAY_CLEAR'});
  expect(cast).toHaveBeenCalled();
 }finally{world.free();}
});

it('does not show opponents outside the rendered view or hidden from the actual camera',()=>{
 const at:readonly [number,number,number]=[0,5.1,2];
 const world=new RAPIER.World({x:0,y:0,z:0});
 const blocker=world.createCollider(RAPIER.ColliderDesc.cuboid(.4,.4,.15).setTranslation(0,4.9,1));
 world.step();
 const stageRayBlocked=vi.fn((from:readonly [number,number,number],to:readonly [number,number,number])=>{
  const [x,y,z]=to.map((v,i)=>v-from[i]!);const length=Math.hypot(x!,y!,z!);
  const ray=new RAPIER.Ray({x:from[0],y:from[1],z:from[2]},{x:x!/length,y:y!/length,z:z!/length});
  return world.castRay(ray,length,true)!==null;
 });
 const onScreen=vi.fn(()=>false);
 const base={nativeTick:42,sourceStage:[25,17,26,0],matchState:'PLAYING' as const,
  paused:false,stopReason:null,human:{body:[0,3.9,0],grounded:true,alive:true},aim:[0,0,-1],
  cpu:[{id:'B1',physicalFoot:[0,3.1,-4],rejoined:true,lifeState:'ACTIVE' as const,hp:83}],stageRayBlocked};
 const player={...base,playerForwardSight:true,playerView:{origin:at,onScreen}};
 try {
  expect(sourceB167EnemyCombatCue(player)).toBeNull();
  expect(stageRayBlocked).not.toHaveBeenCalled();
  expect(sourceB167EnemyCombatCue(base)).toMatchObject({state:'STAGE_RAY_CLEAR'});
  onScreen.mockReturnValue(true);
  expect(sourceB167EnemyCombatCue(player)).toBeNull();
  expect(stageRayBlocked).toHaveBeenLastCalledWith(at,[0,4,-4]);
  world.removeCollider(blocker,false);world.step();
  expect(sourceB167EnemyCombatCue(player)).toMatchObject({state:'STAGE_RAY_CLEAR'});
 }finally{world.free();}
});
