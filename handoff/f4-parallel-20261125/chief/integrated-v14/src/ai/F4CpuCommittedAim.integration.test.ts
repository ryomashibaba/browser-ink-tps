import {beforeAll,expect,it,vi} from 'vitest';
import {Vec3} from 'playcanvas';
import RAPIER from '@dimforge/rapier3d-compat';
import {CpuAgentSystem,type CpuFireRequest} from './CpuAgentSystem';
import {PLAYER_CHARACTER_PHYSICS} from '../player/PlayerCharacterPhysics';

type Subject=Pick<CpuAgentSystem,'aimF4ShotAtLaunch'|'clearF4LeadHistory'> & {
 b181NativeFrame:number;
 b181NativeHumanColliderMode:'HUMAN'|'SQUID';
 b212PreviousHuman:Vec3|null;
 f4LeadTargets:WeakMap<Vec3,NonNullable<CpuFireRequest['f4Opponent']>>;
 b212AimAtMovingNativeActor(bot:unknown,id:string,body:Vec3,dt:number):Vec3;
 sampleF4LeadBody(id:string,position:Vec3|null,mode:string,predictable:boolean):void;
};
beforeAll(async()=>{await RAPIER.init();});

it('keeps a paid windup on the same human through stance changes, but respects current Rapier cover and life',()=>{
 const world=new RAPIER.World({x:0,y:0,z:0});
 try{
  const cast=(from:Vec3,to:Vec3)=>{
   const delta=new Vec3().sub2(to,from),distance=delta.length();
   return world.castRay(new RAPIER.Ray(from,delta.normalize()),distance,true)!==null;
  };
  const app:Subject=Object.assign(Object.create(CpuAgentSystem.prototype) as Subject,{
   f4WholeNavigation:true,f4LeadEnabled:true,f4ResearchCombatStageRay:cast,
   b181NativeFrame:40,b181NativeHumanColliderMode:'HUMAN' as const,
   f4LeadHistory:new Map(),f4LeadTargets:new WeakMap(),
   f4AimEvidence:{currentTarget:0,predictedTarget:0,staleTargetRejected:0,outOfRange:0,covered:0}
  });
  const track=(x:number,mode:'HUMAN'|'SQUID',grounded:boolean)=>{
   app.b181NativeFrame++;
   app.b181NativeHumanColliderMode=mode;
   app.b212PreviousHuman=new Vec3(x,1,0);
   app.sampleF4LeadBody('HUMAN',app.b212PreviousHuman,grounded?mode:mode+':AIR',grounded);
  };
  const origin=new Vec3(0,1,0),flight=vi.fn(()=>8);

  track(3,'HUMAN',true);
  const target=app.b212AimAtMovingNativeActor(null,'HUMAN',new Vec3(3,1,0),1/60);
  const request={target,f4Opponent:app.f4LeadTargets.get(target)} as CpuFireRequest;

  track(3.05,'SQUID',true);
  const squid=app.aimF4ShotAtLaunch(request,origin,8,flight);
  expect(squid?.x).toBeCloseTo(3.05); // current target, no extrapolation across a shape change
  expect(squid?.y).toBeCloseTo(1+PLAYER_CHARACTER_PHYSICS.squidCenterOffsetYMeters);
  expect(flight).not.toHaveBeenCalled();
  track(3.10,'HUMAN',false);
  expect(app.aimF4ShotAtLaunch(request,origin,8,flight)?.x).toBeCloseTo(3.10);
  expect(flight).not.toHaveBeenCalled();
  track(3.15,'HUMAN',true);
  expect(app.aimF4ShotAtLaunch(request,origin,8,flight)?.x).toBeCloseTo(3.15);
  expect(flight).not.toHaveBeenCalled();
  track(3.20,'HUMAN',true);
  expect(app.aimF4ShotAtLaunch(request,origin,8,flight)?.x).toBeCloseTo(3.60);
  expect(flight).toHaveBeenCalled();

  world.createCollider(RAPIER.ColliderDesc.cuboid(.04,2,2).setTranslation(1.5,1,0));
  world.step();
  expect(app.aimF4ShotAtLaunch(request,origin,8,flight)).toBeNull();
  // The test leaves the same actor id and pose, but a real absence removes
  // its old track, like a despawn/death. No reuse of the old paid target.
  app.sampleF4LeadBody('HUMAN',null,'HUMAN',false);
  track(3.20,'HUMAN',true);
  expect(app.f4LeadTargets.get(app.b212AimAtMovingNativeActor(null,'HUMAN',new Vec3(3.2,1,0),1/60))?.life)
   .not.toBe(request.f4Opponent?.life);
  expect(app.aimF4ShotAtLaunch(request,origin,8,flight)).toBeNull();
 }finally{world.free();}
});
