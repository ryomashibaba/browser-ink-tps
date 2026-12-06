import {Entity,Vec3} from 'playcanvas';
import {afterEach,beforeAll,beforeEach,describe,expect,it,vi} from 'vitest';
import {ThirdPersonCamera,type CombatAimQuery} from './ThirdPersonCamera';
import {CpuAgentSystem} from '../ai/CpuAgentSystem';
import {ProjectileSystem} from '../projectile/ProjectileSystem';
import {PlayerResources} from '../combat/PlayerResources';
import {CombatTargetSystem} from '../combat/CombatTargetSystem';
import {PerformanceStats} from '../core/PerformanceStats';
import {Team} from '../ink/types';
import {initializeRapier,RapierStagePhysics} from '../physics/RapierStagePhysics';
import {undertowT21dConnectivityQaStage} from '../stage/undertow/UndertowSpillwayConnectivityQa';
import {nearestT21SourceSupportedLanding} from '../stage/undertow/UndertowPhase14ECpuHandoff';
import {buildT21F4ResearchStage} from '../stage/undertow/UndertowT21F4PhotoRouteReconstruction';

// Explicit UNIT fixtures, never native encounter evidence. Rendering/DOM only
// are stubs; CPU hit-volume queries, flight and direct HP application are real.
const originalStage=undertowT21dConnectivityQaStage();
let originalPhysics:RapierStagePhysics;
beforeAll(async()=>{
 await initializeRapier();
 originalPhysics=new RapierStagePhysics(1/60,originalStage);originalPhysics.step();
});
beforeEach(()=>{
 vi.stubGlobal('window',{addEventListener:vi.fn()});
 vi.stubGlobal('document',{addEventListener:vi.fn(),
  createElement:()=>({
   id:'',hidden:false,textContent:'',dataset:{} as Record<string,string>,
   style:{cssText:''},
   setAttribute:vi.fn()
  }),body:{appendChild:vi.fn()}});

 vi.spyOn(Entity.prototype,'addComponent').mockImplementation(()=>null as never);
});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();});
function camera(blocker:Vec3|null=null){
 const from=new Vec3(.72,1.06,-6),direction=new Vec3(-.72,0,16).normalize();
 const entity={camera:{nearClip:0,farClip:100,
  screenToWorld:(_x:number,_y:number,d:number)=>from.clone().add(direction.clone().mulScalar(d))}};
 const physics={castStageSegment:()=>blocker?{
  point:blocker,distance:from.distance(blocker)}:null};
 const canvas={addEventListener:vi.fn(),getBoundingClientRect:()=>({width:1600,height:900})};
 return {view:new ThirdPersonCamera(canvas as never,entity as never,[],physics as never),from,direction,canvas};
}
function fixtureCpu(stats:PerformanceStats){
 const target={id:'UNIT_ONLY_B1',team:Team.B,position:new Vec3(0,0,10),
  hp:100,lifeState:'ACTIVE',mobilityState:'GROUND',weaponGuarding:false,
  hpRecoveryDelaySeconds:0};
 const cpu=Object.create(CpuAgentSystem.prototype) as CpuAgentSystem;
 Object.assign(cpu,{bots:[target],stats,b213SourceCounterfireEnabled:false});
 return {cpu,target};
}
describe('B367 native projectile damage resolution is REAL CPU HP',()=>{
 it('returns exact immutable observed HP reduction without inventing CPU splat',()=>{
  const stats=new PerformanceStats(),{cpu,target}=fixtureCpu(stats);
  const event={botId:target.id,distance:2,point:new Vec3(0,0,10),
   guarded:false};
  const first=cpu.applyProjectileHit(event,28,'HUMAN');
  expect(first).toMatchObject({botId:target.id,sourceKind:'HUMAN',
   hpBefore:100,hpAfter:72,realHpLoss:28,
   shieldAbsorbed:false,lethalHpZero:false});
  expect(target.hp).toBe(72);expect(stats.humanCpuDirectHits).toBe(1);
  const lethal=cpu.applyProjectileHit(event,100,'HUMAN');
  expect(lethal).toMatchObject({hpBefore:72,hpAfter:0,
   realHpLoss:72,lethalHpZero:true});
  expect(stats.humanCpuDirectHits).toBe(2);
  // The 60Hz CpuAgentSystem native splat lifecycle has NOT run yet.
  expect(target.lifeState).toBe('ACTIVE');
  expect(cpu.applyProjectileHit(event,10,'HUMAN')).toBeNull();
 });
 it('never awards a HUMAN hit for an actual CPU projectile',()=>{
  const stats=new PerformanceStats(),{cpu,target}=fixtureCpu(stats);
  const result=cpu.applyProjectileHit({botId:target.id,
   distance:1,point:new Vec3(),guarded:false},25,'CPU','A1');
  expect(result?.realHpLoss).toBe(25);
  expect(stats.humanCpuDirectHits).toBe(0);
 });
});
describe('SOURCE combat center-ray distance',()=>{
 it('requires source controls and leaves the default camera unchanged',()=>{
  const {view}=camera();const query=vi.fn();
  expect(()=>view.enableSourceCombatAim(query)).toThrow('SOURCE_PRACTICE_REQUIRED');
  expect(view.getAimTarget().z).toBeGreaterThan(70);expect(query).not.toHaveBeenCalled();
 });
 it('uses the exact living enemy intersection without applying damage',()=>{
  const {view,from}=camera(),stats=new PerformanceStats();
  const {cpu,target}=fixtureCpu(stats);view.enableSourcePracticeControls();
  view.enableSourceCombatAim((a,b)=>cpu.findNearestCombatHit(a,b,Team.A));
  const point=view.getAimTarget(),hit=cpu.findNearestCombatHit(from,point.clone().add(new Vec3(0,0,.01)),Team.A);
  expect(point.z).toBeGreaterThan(9.6);expect(point.z).toBeLessThan(10);
  expect(hit?.botId).toBe(target.id);expect(target.hp).toBe(100);
  expect(view.sourceCombatAimSnapshot()).toMatchObject({
   id:target.id,guarded:false});
  expect(view.sourceCombatAimSnapshot()!.distanceMeters).toBeGreaterThan(1);
  expect(stats.humanCpuDirectHits).toBe(0);
  target.position.x=2;expect(view.getAimTarget().z).toBeGreaterThan(70);
  expect(view.sourceCombatAimSnapshot()).toBeNull();
  target.position.x=0;target.lifeState='SPLATTED';expect(view.getAimTarget().z).toBeGreaterThan(70);
  target.lifeState='ACTIVE';target.team=Team.A;expect(view.getAimTarget().z).toBeGreaterThan(70);
 });
 it('never queries beyond original world cover and gives cover priority at ties',()=>{
  const block=new Vec3(.495,1.06,-1),{view}=camera(block);
  const {cpu}=fixtureCpu(new PerformanceStats());view.enableSourcePracticeControls();
  view.enableSourceCombatAim((a,b)=>cpu.findNearestCombatHit(a,b,Team.A));
  expect(view.getAimTarget().equals(block)).toBe(true);
  expect(view.sourceCombatAimSnapshot()).toBeNull();
  const query:CombatAimQuery=(a,b)=>({point:b.clone(),distance:a.distance(b)});
  view.enableSourceCombatAim(query);expect(view.getAimTarget().equals(block)).toBe(true);
 });
 it('uses the nearer real Rapier blocker for SOURCE aim when paint is slightly behind cover',()=>{
  // 5cm source paint-plane separation falls within the historical 6cm
  // visual tolerance; SOURCE physical shots already respect the .48m solid.
  const worldPoint=new Vec3(0,0,.53);
  const originalCover=new Vec3(0,0,.48);
  const surface={intersectRay:vi.fn(()=>({
   distance:.53,worldPoint
  }))};
  const physics={castStageSegment:vi.fn(()=>({
   distance:.48,point:originalCover,solidId:'UNIT_SOURCE_COVER'
  }))};
  const entity={camera:{nearClip:0,farClip:100,
   screenToWorld:(_x:number,_y:number,d:number)=>new Vec3(0,0,d)}};
  const canvas={addEventListener:vi.fn(),
   getBoundingClientRect:()=>({width:1600,height:900})};
  const view=new ThirdPersonCamera(
   canvas as never,entity as never,[surface] as never,physics as never);
  // T20/historical camera still keeps its paint-plane visual tolerance.
  expect(view.getAimTarget().z).toBeCloseTo(.53,5);
  view.enableSourcePracticeControls();
  let opponentDistance=.49;
  const query=vi.fn(() =>({
   botId:'UNIT_ONLY_B1',guarded:false,distance:opponentDistance,
   point:new Vec3(0,0,opponentDistance)
  }));
  view.enableSourceCombatAim(query);
  // A live CPU .01m BEHIND the true collider must never become a valid
  // center-ray aim target, even if painted geometry lies .05m beyond.
  expect(view.getAimTarget().z).toBeCloseTo(.48,5);
  expect(view.sourceCombatAimSnapshot()).toBeNull();
  expect(query).toHaveBeenCalledOnce();
  // A genuinely visible CPU .05m in FRONT of the same real cover stays
  // targetable; no loss of actual legitimate aim.
  opponentDistance=.42;
  expect(view.getAimTarget().z).toBeCloseTo(.42,5);
  expect(view.sourceCombatAimSnapshot()).toMatchObject({
   id:'UNIT_ONLY_B1',distanceMeters:.42
  });
 });
 it('rejects malformed queries',()=>{
  const {view}=camera();view.enableSourcePracticeControls();
  for(const distance of [NaN,Infinity,-1,1000]){
   view.enableSourceCombatAim(()=>({point:new Vec3(0,0,10),distance}));
   expect(view.getAimTarget().z).toBeGreaterThan(70);
  }
 });
 it('keeps a real original Rapier landing slab ahead of an occluded test actor',async()=>{
  const stage=originalStage;
  const solid=stage.solids.find(s=>s.id==='UndertowT21D:first-drop-landing-negative-z')!;
  const link=stage.navigationLinks!.find(l=>l.id==='first-drop-negative-z-3')!;
  const foot=nearestT21SourceSupportedLanding(solid,{x:link.start[0],y:link.start[1],z:link.start[2]});
  const physics=originalPhysics;
  const from=new Vec3(foot.x,foot.y+2,foot.z);
  const canvas={addEventListener:vi.fn(),getBoundingClientRect:()=>({width:1600,height:900})};
  const entity={camera:{nearClip:0,farClip:100,
   screenToWorld:(_x:number,_y:number,d:number)=>from.clone().add(new Vec3(0,-d,0))}};
  const view=new ThirdPersonCamera(canvas as never,entity as never,[],physics);
  const {cpu,target}=fixtureCpu(new PerformanceStats());
  target.position.set(foot.x,foot.y-3,foot.z); // explicitly occluded UNIT fixture
  const unbounded=cpu.findNearestCombatHit(from,from.clone().add(new Vec3(0,-8,0)),Team.A);
  expect(unbounded?.botId).toBe(target.id);
  view.enableSourcePracticeControls();view.enableSourceCombatAim((a,b)=>cpu.findNearestCombatHit(a,b,Team.A));
  const aim=view.getAimTarget();
  expect(aim.y).toBeCloseTo(foot.y,2);expect(target.hp).toBe(100);
  expect(physics.castStageSegment(from,aim.clone().add(new Vec3(0,-.1,0)),'ink-projectile')?.solidId).toBe(solid.id);
  expect([stage.solids.length,stage.paintSurfaces.length,stage.navigationLinks!.length]).toEqual([25,17,26]);
 });
 it('corrects far-background ballistic compensation; real projectile alone awards HP damage',()=>{
  function shoot(actorDistance:boolean){
   const stats=new PerformanceStats(),{cpu,target}=fixtureCpu(stats),{view}=camera();
   if(actorDistance){view.enableSourcePracticeControls();view.enableSourceCombatAim((a,b)=>cpu.findNearestCombatHit(a,b,Team.A));}
   const resources=new PlayerResources(stats),app={root:new Entity('UNIT_ONLY')};
   const feedback={shot:vi.fn(),impact:vi.fn(),updateChargeVisual:vi.fn()};
   const projectile=new ProjectileSystem(app as never,[],{castStageSegment:()=>null} as never,
    {enqueue:vi.fn()} as never,resources,new CombatTargetSystem(app as never,stats,false),cpu,feedback as never,stats);
   const body=new Vec3(0,0,0),muzzle=new Vec3(0,.42,.58);
   const aim=projectile.solvePlayerLaunchDirection(muzzle,view.getAimTarget());
   for(let i=0;i<100;i++)projectile.fixedUpdate(1/60,i===0,false,muzzle,aim,Team.A,body,true,false);
   return {hp:target.hp,hits:stats.humanCpuDirectHits};
  }
  expect(shoot(false)).toEqual({hp:100,hits:0});
  const corrected=shoot(true);expect(corrected.hp).toBeLessThan(100);expect(corrected.hits).toBe(1);
 });

 it('sweeps the F4 human projectile through the solved aim point and respects cadence after idle',()=>{
  const stats=new PerformanceStats(),{cpu,target}=fixtureCpu(stats);
  target.position.x=100;
  const resources=new PlayerResources(stats),app={root:new Entity('UNIT_ONLY')};
  const feedback={shot:vi.fn(),impact:vi.fn(),updateChargeVisual:vi.fn()};
  const muzzle=new Vec3(0,1.5,0),aimPoint=new Vec3(0,1.5,10);
  let sweptY:number|undefined;
  const physics={
   hasF4WholeResearchTrimesh:true,
   f4PaintAtStageHit:()=>null,
   castStageSegment:(from:Vec3,to:Vec3)=>{
    if(from.z<aimPoint.z&&to.z>=aimPoint.z){
     const fraction=(aimPoint.z-from.z)/(to.z-from.z);
     sweptY=from.y+(to.y-from.y)*fraction;
    }
    return null;
   }
  };
  const projectile=new ProjectileSystem(app as never,Array.from({length:17},(_,i)=>({id:`TEST_${i}`,intersectSegment:()=>null})) as never,physics as never,
   {enqueue:vi.fn()} as never,resources,new CombatTargetSystem(app as never,stats,false),
   cpu,feedback as never,stats);
  projectile.enableNativeSourceHumanPhysicalContact(()=>'HUMAN');
  projectile.enableF4RealPhysicalHitFeedback(buildT21F4ResearchStage(originalStage));
  // The center-ray assertion uses the grounded first shot's accuracy.
  stats.playerGrounded=true;
  const aim=projectile.solvePlayerLaunchDirection(muzzle,aimPoint);
  for(let i=0;i<100;i++)
   // F4's human fire gate requires an alive, damageable shooter. Keep the
   // fixture aligned with live play instead of silently testing a splatted actor.
   projectile.fixedUpdate(1/60,i===0,false,muzzle,aim,Team.A,muzzle,true,true);
  expect(sweptY).toBeDefined(); expect(Math.abs(sweptY!-aimPoint.y)).toBeLessThan(0.02);
  expect(stats.shotsFired).toBe(1);
  expect(stats.humanCpuDirectHits).toBe(0);

  const shotTicks:number[]=[];
  for(let i=0;i<12;i++){
   const shots=stats.shotsFired;
   projectile.fixedUpdate(1/60,true,false,muzzle,aim,Team.A,muzzle,true,true);
   if(stats.shotsFired>shots)shotTicks.push(i);
  }
  expect(shotTicks).toEqual([0,6]);
 });
});

describe('B375 actual source-only mouse sensitivity',()=>{
 it('leaves frozen default camera at the 1.0x original look rate',()=>{
  const {view,canvas}=camera();
  const key=vi.mocked(window.addEventListener).mock.calls.find(q=>q[0]==='keydown')![1] as (e:any)=>void;
  const move=vi.mocked(document.addEventListener).mock.calls.find(q=>q[0]==='mousemove')![1] as (e:any)=>void;
  Object.assign(document,{pointerLockElement:canvas});
  key({code:'BracketRight',repeat:false,altKey:false,ctrlKey:false,
   metaKey:false,preventDefault:vi.fn()});
  move({movementX:10,movementY:-10});
  const s=view.sourcePracticeViewSnapshot();
  expect(s.sourcePracticeOnly).toBe(false);
  expect(s.sourceAimSensitivityMultiplier).toBe(1);
  expect(s.sourceAimSensitivityAffectsPhysics).toBe(false);
  expect(s.yawDegrees).toBeCloseTo(2.2,5);
  expect(s.pitchDegrees).toBeCloseTo(-10.2,5);
 });
 it('requires genuine source pointer lock; ignores repeat/modifier and clamps sensitivity',()=>{
  const {view,canvas}=camera();
  const key=vi.mocked(window.addEventListener).mock.calls.find(q=>q[0]==='keydown')![1] as (e:any)=>void;
  const move=vi.mocked(document.addEventListener).mock.calls.find(q=>q[0]==='mousemove')![1] as (e:any)=>void;
  const event=(code:string,overrides:Record<string,unknown>={})=>({
   code,repeat:false,altKey:false,ctrlKey:false,metaKey:false,
   preventDefault:vi.fn(),...overrides
  });
  view.enableSourcePracticeControls();
  key(event('BracketRight'));
  expect(view.sourcePracticeViewSnapshot().sourceAimSensitivityMultiplier).toBe(1);
  Object.assign(document,{pointerLockElement:canvas});
  key(event('BracketRight',{repeat:true}));
  key(event('BracketRight',{altKey:true}));
  expect(view.sourcePracticeViewSnapshot().sourceAimSensitivityMultiplier).toBe(1);
  const accepted=event('BracketRight');key(accepted);
  expect(accepted.preventDefault).toHaveBeenCalledOnce();
  expect(view.sourcePracticeViewSnapshot().sourceAimSensitivityMultiplier).toBe(1.25);
  move({movementX:10,movementY:-10});
  expect(view.sourcePracticeViewSnapshot()).toMatchObject({
   sourceAimSensitivityMultiplier:1.25,sourceAimSensitivityAffectsPhysics:false});
  expect(view.sourcePracticeViewSnapshot().yawDegrees).toBeCloseTo(2.75,5);
  expect(view.sourcePracticeViewSnapshot().pitchDegrees).toBeCloseTo(-9.75,5);
  for(let i=0;i<10;i++)key(event('BracketRight'));
  expect(view.sourcePracticeViewSnapshot().sourceAimSensitivityMultiplier).toBe(1.75);
  for(let i=0;i<10;i++)key(event('BracketLeft'));
  expect(view.sourcePracticeViewSnapshot().sourceAimSensitivityMultiplier).toBe(.5);
  key(event('KeyQ'));
  expect(view.sourcePracticeViewSnapshot().shoulderSide).toBe('LEFT');
  expect([originalStage.solids.length,originalStage.paintSurfaces.length,
   originalStage.navigationLinks?.length]).toEqual([25,17,26]);
 });
});

describe('F4 QA: accepted physical shooter receipt',()=>{
 function encounter(muzzleWall:boolean,enable:boolean){
  const stats=new PerformanceStats(),{cpu,target}=fixtureCpu(stats),{view}=camera();
  view.enableSourcePracticeControls();
  view.enableSourceCombatAim((a,b)=>cpu.findNearestCombatHit(a,b,Team.A));
  // Explicit synthetic fixture, but REAL camera/flight/CPU HP and Rapier
  // projectile cast. The low obstacle blocks only the muzzle trajectory.
  const stage={...originalStage,paintSurfaces:[],solids:muzzleWall?[{
    id:'UNIT_MUZZLE_COVER',center:[0,.34,1.5] as const,
    size:[2,.78,.24] as const,material:'dark' as const,
    render:false,projectileBlocker:true,cameraBlocker:true
  }]:[]};
  const physics=new RapierStagePhysics(1/60,stage);physics.step();
  const app={root:new Entity('UNIT_ONLY')},resources=new PlayerResources(stats);
  const feedback={shot:vi.fn(),impact:vi.fn(),updateChargeVisual:vi.fn(),
    confirmedHumanCpuDamage:vi.fn()};
  const projectile=new ProjectileSystem(app as never,[],physics,
   {enqueue:vi.fn()} as never,resources,
   new CombatTargetSystem(app as never,stats,false),cpu,feedback as never,stats);
  Object.assign(projectile,{f4PhysicalHitCueOn:enable,b367Enabled:enable});
  const body=new Vec3(0,0,0),muzzle=new Vec3(0,.42,.58);
  const aimTarget=view.getAimTarget(),aim=projectile.solvePlayerLaunchDirection(muzzle,aimTarget);
  const aimReceipt={cameraCpuId:view.sourceCombatAimSnapshot()!.id,
   cameraTarget:[aimTarget.x,aimTarget.y,aimTarget.z] as const};
  projectile.fixedUpdate(1/60,true,false,muzzle,aim,Team.A,body,true,false,undefined,false,undefined,true,false,aimReceipt);
  const accepted=projectile.f4ActualShooterReceipts();
  for(let i=0;i<90;i++)projectile.fixedUpdate(1/60,false,false,muzzle,aim,Team.A,body,true,false);
  return {projectile,accepted,hp:target.hp,hits:stats.humanCpuDirectHits};
 }
 it('preserves visible camera target but records Rapier muzzle cover, not a false CPU hit',()=>{
  const x=encounter(true,true);
  expect(x.accepted).toMatchObject([{launchFrame:1,muzzle:[0,.42,.58],
    aim:{cameraCpuId:'UNIT_ONLY_B1'},outcome:null}]);
  expect(x.projectile.f4ActualShooterReceipts()).toMatchObject([{
    outcome:{reason:'ORIGINAL_SOLID',targetId:null,hpLoss:null}}]);
  expect([x.hp,x.hits]).toEqual([100,0]);
 });
 it('attaches actual enemy HP loss without changing projectile outcome and clears on reset',()=>{
  const x=encounter(false,true),off=encounter(false,false);
  expect([x.hp,x.hits]).toEqual([off.hp,off.hits]);expect(x.hits).toBe(1);
  expect(off.projectile.f4ActualShooterReceipts()).toEqual([]);
  const receipts=x.projectile.f4ActualShooterReceipts();
  expect(receipts).toMatchObject([{outcome:{reason:'REAL_CPU_HIT',
    targetId:'UNIT_ONLY_B1',hpLoss:100-x.hp}}]);
  receipts[0]!.aim.cameraTarget[0]=999;
  expect(x.projectile.f4ActualShooterReceipts()[0]!.aim.cameraTarget[0]).not.toBe(999);
  x.projectile.reset();expect(x.projectile.f4ActualShooterReceipts()).toEqual([]);
 });
});
