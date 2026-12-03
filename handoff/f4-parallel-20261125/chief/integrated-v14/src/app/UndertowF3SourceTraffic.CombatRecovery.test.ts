import {beforeAll,expect,it} from 'vitest';
import RAPIER from '@dimforge/rapier3d-compat';
import {Vec3} from 'playcanvas';
import {Team} from '../ink/types';
import {F4PatrolNavigation} from '../ai/F4PatrolNavigation.mjs';
import {GAME_CONFIG} from '../config/game/gameConfig';
import {UndertowF3SourceTraffic,type F3TrafficCpu} from './UndertowF3SourceTraffic';

beforeAll(async()=>{await RAPIER.init();});

function setup(){
 const world=new RAPIER.World({x:0,y:0,z:0});
 world.createCollider(RAPIER.ColliderDesc.cuboid(6,.1,9).setTranslation(0,-.1,22));
 const wall=(x:number)=>world.createCollider(RAPIER.ColliderDesc.cuboid(.62,1,.08).setTranslation(x,.9,22));
 const right=wall(.85);world.step();
 const actor=(id:string,team:Team.A|Team.B,z:number):F3TrafficCpu=>({
  id,team,position:new Vec3(0,0,z),agent:{} as F3TrafficCpu['agent'],
  mobilityState:'GROUND',thinkRemaining:0,paintRemaining:0,fireRemaining:0,jumpCooldownSeconds:0,
  lifeState:'ACTIVE',hp:100,ink:100,weaponId:'needle-smg'
 });
 const a=actor('A1',Team.A,20),enemy=actor('B1',Team.B,25);
 a.f4RecoveringHp=true;a.hp=30;
 const target=enemy.position.clone().add(new Vec3(0,GAME_CONFIG.cpu.muzzleHeightMeters,0));
 const goals=new Map();
 const palette:{enemy:Vec3|null;neutral:boolean}={enemy:null,neutral:false};
 const nav={auditNavMeshProjection:(point:Vec3)=>({success:true,nearestPoint:point.clone(),distanceMeters:0})};
 const traffic=Object.assign(Object.create(UndertowF3SourceTraffic.prototype),{
  freeCombat:true,f4PlayableRecovery:true,f4WholeSupport:()=>true,physicallyRejoined:new Set([a.id,enemy.id]),
  bots:[a,enemy],f4WholeGoals:goals,b137NativeTick:100,realGoalRequests:0,
  f4PatrolNavigation:new F4PatrolNavigation(),f4LastSeenOpponent:new Map(),nav,
  respawnOriginalDrops:new Set(),patrolGoals:new Map(),f4LocalCombatProposals:{attempts:0,candidateCount:0,admitted:0},
  f4LiveCpuSight:()=>({actorId:enemy.id,target}),f4Posture:()=> 'EVEN',
  f4WholeWalkTarget:(_from:Vec3,to:Vec3)=>to.clone(),
  sourceInk:{sampleWorld:(p:Vec3)=>({owner:palette.enemy&&p.distance(palette.enemy)<.08?Team.B:
   palette.neutral?Team.Neutral:Team.A})},
  sourceNativeCharacterFootHit:(p:Vec3)=>{
   const floor=world.castRay(new RAPIER.Ray({x:p.x,y:p.y+.18,z:p.z},{x:0,y:-1,z:0}),.4,true);
   return floor?{solidId:`floor-${floor.collider.handle}`,point:new Vec3(p.x,p.y+.18-floor.timeOfImpact,p.z),normal:new Vec3(0,1,0)}:null;
  },
  physics:{castStageSegment:(from:Vec3,to:Vec3)=>{
   const diff=to.clone().sub(from),length=diff.length();
   return world.castRay(new RAPIER.Ray(from,diff.normalize()),length,true);
  }}
 });
 const choose=()=>{
  const out=new Vec3();
  return traffic.chooseF4WholeGoal(a.id,a.position,out,true)?out:null;
 };
 return {world,wall,right,traffic,palette,goals,a,target,choose};
}

it('does not route from a covered own-ink probe to an enemy-ink endpoint',()=>{
 const t=setup();
 try{
  t.traffic.f4WholeWalkTarget=(_from:Vec3,to:Vec3)=>{
   if(to.x<=0)return to.clone();
   const endpoint=to.clone().add(new Vec3(0,0,.2));
   t.palette.enemy=endpoint.clone();
   return endpoint;
  };
  const selected=t.choose();
  expect(selected).not.toBeNull();
  expect(selected!.x).toBeLessThan(0);
  expect(t.palette.enemy).not.toBeNull();
  expect(t.goals.get(t.a.id)).toMatchObject({retreatTier:2,recovering:true});
  expect(t.a.position).toEqual(new Vec3(0,0,20)); // intent only
 }finally{t.world.free();}
});

it('abandons the stored retreat when physical cover disappears, then resumes ordinary combat after recovery',()=>{
 const t=setup();
 try{
  const safe=t.choose();
  expect(safe!.x).toBeGreaterThan(0);
  expect(t.goals.get(t.a.id).retreatTier).toBe(4);
  expect(t.choose()).toEqual(safe);
  t.world.removeCollider(t.right,false);
  t.wall(-.85);t.world.step();
  t.traffic.b137NativeTick++;
  const alternate=t.choose();
  expect(alternate!.x).toBeLessThan(0);
  expect(t.goals.get(t.a.id).retreatTier).toBe(4);
  t.a.f4RecoveringHp=false;t.a.hp=70;t.traffic.b137NativeTick++;
  const reengage=t.choose();
  expect(reengage).not.toBeNull();
  expect(t.goals.get(t.a.id)).toMatchObject({recovering:false});
  expect(t.goals.get(t.a.id).retreatTier).toBeUndefined();
 }finally{t.world.free();}
});

it('retreats to usable neutral ground instead of freezing when all own ink was lost',()=>{
 const t=setup();
 try{
  t.palette.neutral=true;
  const escape=t.choose();
  expect(escape!.x).toBeGreaterThan(0);
  expect(t.goals.get(t.a.id).retreatTier).toBe(3);
 }finally{t.world.free();}
});
