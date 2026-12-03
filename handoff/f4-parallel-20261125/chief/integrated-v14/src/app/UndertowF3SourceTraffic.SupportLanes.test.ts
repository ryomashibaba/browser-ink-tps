import {beforeAll, describe, expect, it} from 'vitest';
import RAPIER from '@dimforge/rapier3d-compat';
import {Vec3} from 'playcanvas';
import {Team} from '../ink/types';
import {F4PatrolNavigation} from '../ai/F4PatrolNavigation.mjs';
import {F4PatrolSurvey} from '../ai/F4PatrolSurvey.mjs';
import {f4SupportLaneClear} from '../ai/F4FrontlineReturn.mjs';
import {UndertowF3SourceTraffic,type F3TrafficCpu} from './UndertowF3SourceTraffic';

beforeAll(async()=>{await RAPIER.init();});

const round=(team:Team.A|Team.B)=>{
 const mirror=team===Team.A?1:-1;
 const world=new RAPIER.World({x:0,y:0,z:0});
 world.createCollider(RAPIER.ColliderDesc.cuboid(6,.1,10).setTranslation(0,-.1,16*mirror));
 world.step();
 const bot=(id:string,x:number,z:number,weaponId:F3TrafficCpu['weaponId']):F3TrafficCpu=>({
  id,team,position:new Vec3(x,0,z*mirror),agent:{} as F3TrafficCpu['agent'],
  mobilityState:'GROUND',thinkRemaining:0,paintRemaining:0,fireRemaining:0,jumpCooldownSeconds:0,
  lifeState:'ACTIVE',hp:100,ink:100,weaponId
 });
 const leader=bot('front',0,14,'needle-smg');
 const a=bot('a',-.45,20,'needle-smg'),b=bot('b',-.5,21,'needle-smg');
 const bots=[a,b,leader];
 const goals=new Map();
 const returns=new Map([[a.id,800],[b.id,800]]);
 const traffic=Object.assign(Object.create(UndertowF3SourceTraffic.prototype),{
  bots, physicallyRejoined:new Set(bots.map(b=>b.id)), b137NativeTick:100,
  f4ReturnUntil:returns,f4NextCenterHold:new Map(),f4WholeGoals:goals,
  f4WholeSupport:()=>true,freeCombat:true,f4PlayableRecovery:true,realGoalRequests:0,
  f4WholeDrops:new Map(),f4WholeIngress:new Map(),f4PatrolNavigation:new F4PatrolNavigation(),
  f4WholeDirections:new Map(),f4PatrolSurvey:new F4PatrolSurvey(),respawnOriginalDrops:new Set(),
  f4Posture:()=> 'EVEN',f4WholeCombatGoal:()=>null, stage:{paintSurfaces:[] as unknown[]},
  nav:{auditNavMeshProjection:(p:Vec3)=>({success:true,nearestPoint:p.clone(),distanceMeters:0})},
  f4WholeWalkTarget:(_from:Vec3,to:Vec3,_short:boolean,max?:number)=>Number.isFinite(max)?to.clone():null,
  sourceNativeCharacterFootHit:(p:Vec3)=>{
   const hit=world.castRay(new RAPIER.Ray({x:p.x,y:p.y+.18,z:p.z},{x:0,y:-1,z:0}),.4,true);
   return hit?{solidId:`floor-${hit.collider.handle}`,point:new Vec3(p.x,p.y+.18-hit.timeOfImpact,p.z),normal:new Vec3(0,1,0)}:null;
  }
 });
 const paint={blocked:false};
 traffic.sourceInk={sampleWorld:(p:Vec3)=>({owner:paint.blocked&&p.x<-.7?Team.Neutral:team})};
 const request=(b:F3TrafficCpu)=>{
  const out=new Vec3();
  return traffic.chooseF4WholeGoal(b.id,b.position,out,true)?out:null;
 };
 return {a,b,leader,goals,returns,traffic,world,request,paint,mirror};
};

describe('live F4 support lanes',()=>{
 for(const team of [Team.A,Team.B] as const)it(`assigns two trailing relaunches separate lanes for team ${team}`,()=>{
  const w=round(team);
  try{
   const first=w.request(w.a),second=w.request(w.b);
   expect(first).not.toBeNull();expect(second).not.toBeNull();
   expect(first!.x).toBeCloseTo(-1.35);expect(second!.x).toBeCloseTo(1.35);
   expect(first!.z).toBeCloseTo(17*w.mirror);expect(second!.z).toBeCloseTo(17*w.mirror);
   expect(w.returns.has(w.a.id)).toBe(true);expect(w.returns.has(w.b.id)).toBe(true);
   expect(w.goals.get(w.a.id).returnAlly).toBe(w.leader.id);
   expect(w.goals.get(w.b.id).returnAlly).toBe(w.leader.id);
   expect(w.a.position.z).toBe(20*w.mirror); // planning only
   expect(w.request(w.a)).toEqual(first); // preserve an open lane
  }finally{w.world.free();}
 });

 it('reassigns a destination repainted during travel and does not honor a splatted ally’s old lane',()=>{
  const w=round(Team.A);
  try{
   expect(w.request(w.a)?.x).toBeCloseTo(-1.35);
   expect(w.request(w.b)?.x).toBeCloseTo(1.35);
   w.b.lifeState='SPLATTED';w.b.hp=0;
   w.traffic.b137NativeTick++;
   w.paint.blocked=true;
   expect(w.request(w.a)?.x).toBeCloseTo(1.35);
   expect(w.goals.get(w.a.id).returnAlly).toBe(w.leader.id);
  }finally{w.world.free();}
 });

 it('checks the routed endpoint again rather than letting steering snap through an occupied lane',()=>{
  const w=round(Team.A);
  try{
   // The initial left-lane probe is clear. Native path ends .20 m
   // closer to the ally, inside its clearance radius.
   w.traffic.f4WholeWalkTarget=(_from:Vec3,to:Vec3,_short:boolean,max?:number)=>
    max===12&&to.x<0?new Vec3(to.x,to.y,to.z+.20):max===12?to.clone():null;
   w.b.position.set(-1.35,0,18.62);
   // At this point B is on our side but still returning and not a front anchor.
   expect(w.request(w.a)?.x).toBeCloseTo(1.35);
  }finally{w.world.free();}
 });

 it('keeps midfield guards separated and releases the lane when the match no longer permits local action',()=>{
  const w=round(Team.A);
  try{
   w.returns.clear();
   w.a.weaponId=w.b.weaponId='rail-charger';
   w.a.position.set(0,0,8.2);
   w.b.position.set(.16,0,8.2);
   w.leader.position.set(0,0,6);
   const first=w.request(w.a),second=w.request(w.b);
   expect(first).not.toBeNull();expect(second).not.toBeNull();
   expect(w.goals.get(w.a.id).centerHold).toBe(true);
   expect(w.goals.get(w.b.id).centerHold).toBe(true);
   expect(first!.distance(second!)).toBeGreaterThanOrEqual(1.5);
   const out=new Vec3();
   w.traffic.chooseF4WholeGoal(w.a.id,w.a.position,out,false);
   expect(w.goals.get(w.a.id)?.centerHold).not.toBe(true);
  }finally{w.world.free();}
 });
 it('never reserves a lane across distinct physical floors',()=>{
  const p={x:1,y:2,z:3};
  expect(f4SupportLaneClear(p,[{...p,y:3}],[{...p,y:1}])).toBe(true);
  expect(f4SupportLaneClear(p,[],[{...p,y:2.2,z:4}])).toBe(false);
 });
});
