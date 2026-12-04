import RAPIER from '@dimforge/rapier3d-compat';
import {Entity,Vec3} from 'playcanvas';
import {beforeAll,expect,test} from 'vitest';
import {PlayerResources} from '../combat/PlayerResources';
import {PerformanceStats} from '../core/PerformanceStats';
import {Team} from '../ink/types';
import {stepF4CurlingInput} from './F4SubRules';
import {SubWeaponSystem} from './SubWeaponSystem';

beforeAll(async()=>{await RAPIER.init();});

test('the recovered charge produces one paid Curling shot that bounces off a real Rapier wall',()=>{
  const world=new RAPIER.World({x:0,y:0,z:0}),entity=new Entity();
  try{
    const wall=world.createCollider(RAPIER.ColliderDesc.cuboid(.025,1,2).setTranslation(.125,1.5,0));
    world.step();
    const wallHits:number[]=[];
    const castStageSegment=(start:Vec3,end:Vec3)=>{
      const delta=end.clone().sub(start),length=delta.length();
      if(length<=0)return null;
      const ray=new RAPIER.Ray(start,delta.mulScalar(1/length));
      const hit=world.castRayAndGetNormal(ray,length,true);
      if(!hit)return null;
      wallHits.push(hit.collider.handle);
      return {distance:hit.timeOfImpact,point:start.clone().add(delta.mulScalar(hit.timeOfImpact)),
        normal:new Vec3(hit.normal.x,hit.normal.y,hit.normal.z),solidId:'fixture-wall'};
    };
    const stats=new PerformanceStats();
    const slot={active:false,launchPoint:new Vec3(),position:new Vec3(),previousPosition:new Vec3(),
      velocity:new Vec3(),entity,f4:undefined as {elapsed:number}|undefined};
    const sub=Object.assign(Object.create(SubWeaponSystem.prototype),{
      stats,resources:new PlayerResources(stats),physics:{
        hasF4WholeResearchTrimesh:true,castStageSegment,f4PaintAtStageHit:()=>null
      },f4Runtime:{findF4CanopyHit:()=>null},cpuAgents:{findNearestCombatHit:()=>null},
      bombs:[slot],f4HumanRepeat:0,nextLaunchId:0,mistTick:0,feedback:{subThrow:()=>{}}
    }) as SubWeaponSystem;
    const recovered=stepF4CurlingInput(28,sub.canStartF4HumanSub('curling-bomb'),true,true,true);
    expect(recovered).toEqual({charge:null,release:28});
    expect(sub.tryThrow('curling-bomb',Team.A,new Vec3(0,1.5,0),new Vec3(1,0,0),undefined,recovered.release??0)).toBe(true);
    expect(slot.velocity.x).toBe(8);
    sub.fixedUpdate(1/60);
    expect(wallHits).toEqual([wall.handle]);
    expect(slot.position.x).toBeCloseTo(.045,4);
    expect(slot.velocity.x).toBeLessThan(0);
    expect(slot.f4?.elapsed).toBe(1);
    expect(sub.canStartF4HumanSub('curling-bomb')).toBe(false);
    expect(stats.playerInk).toBe(35);
    expect(stats.playerSubThrows).toBe(1);
  }finally{entity.destroy();world.free();}
});
