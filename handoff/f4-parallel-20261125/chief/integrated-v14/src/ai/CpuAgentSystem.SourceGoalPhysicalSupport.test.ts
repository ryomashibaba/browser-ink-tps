import {describe,expect,it,vi} from 'vitest';
import {Vec3} from 'playcanvas';
import {Team} from '../ink/types';
import {CpuAgentSystem,f4CpuDropEscapeDirection} from './CpuAgentSystem';

/**
 * The exact real CpuAgentSystem.fixedUpdate tactical goal-selection method
 * with controlled adapter witnesses. This tests that SOURCE target adoption
 * no longer vetoes a genuine .22-.244m original Rapier-supported ramp foot.
 * It does NOT claim to simulate Recast Crowd, Rapier KCC or a 180s match.
 */
function fixture(physicalGapMeters:number,routeStartSnap=0){
  const foot=new Vec3(-5.829700946807861,4.607137680053711,-48.33926010131836);
  const destination=new Vec3(-4.4,4.55,-45.7);
  const agent={
    position:vi.fn(()=>foot.clone()),
    requestMoveTarget:vi.fn(),teleport:vi.fn(),
    resetMoveTarget:vi.fn()
  };
  const bot:any={
    id:'B2',team:Team.B,lifeState:'ACTIVE',hp:100,
    mobilityState:'GROUND',position:foot,
    previousPosition:foot.clone(),agent,
    role:'PAINTER',slot:1,
    jumpCooldownSeconds:0,jumpRespawnWindowSeconds:0,
    subCooldownSeconds:0,specialDecisionCooldownSeconds:0,
    thinkRemaining:0,paintRemaining:10,fireRemaining:10
  };
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.bots=[bot];
  cpu.stage={metadata:{id:'undertow-t21d-partial-connectivity-qa'},
    solids:[{id:'UndertowT21D:right-low-route-ramp-negative-z'}]};
  cpu.goal=new Vec3();
  cpu.f3dSourceGoals={
    isLiveRejoinedSourceCpu:vi.fn(()=>true),
    chooseSourceGoal:vi.fn((_id:string,_foot:Vec3,out:Vec3)=>{
      out.copy(destination);return true;
    }),
    noteRealSourceKccApprovedStep:vi.fn()
  };
  cpu.phase14qF2RecoverableSteps=true;
  cpu.phase14qGroundCollision={
    syncRealCpuFoot:vi.fn(),
    syncActualHumanFoot:vi.fn(),
    sourceFootSupport:vi.fn(()=>({
      solidId:'UndertowT21D:right-low-route-ramp-negative-z',
      point:new Vec3(foot.x,foot.y-physicalGapMeters,foot.z)
    })),
    auditGroundStep:vi.fn(()=>({approved:true,cause:null,colliderOwnerIds:[]}))
  };
  cpu.navigation={
    auditPath:vi.fn((from:Vec3,to:Vec3)=>({
      querySuccess:true,reachedTarget:true,pointCount:2,
      startSnapDistanceMeters:routeStartSnap,endSnapDistanceMeters:0,
      endpointErrorMeters:0,
      nativePathPoints:[from,to]
    })),
    closestPoint:vi.fn((p:Vec3)=>p.clone()),
    auditNavMeshProjection:vi.fn((p:Vec3)=>({
      success:true,
      nearestPoint:{x:p.x,y:p.y,z:p.z},
      distanceMeters:0
    })),
    fixedUpdate:vi.fn()
  };
  cpu.updateResources=vi.fn();
  cpu.observeSourceGroundStep=vi.fn();
  cpu.b234ObserveRealCpu=vi.fn();
  cpu.syncStats=vi.fn();
  cpu.qaContinuity={
    observe:vi.fn(),
    snapshot:vi.fn(()=>({
      suspectedStallCount:0,longestStallSeconds:0,actors:[]
    }))
  };
  cpu.qaMotionGoals=new Map();
  cpu.sourceLastAdmittedRouteGoal=new Map();
  cpu.sourceLiveNativeMotionGoal=new Map();
  cpu.sourceCrowdRefreshedThisLife=new Set();
  cpu.sourceLastPhysicalBlockedTick=new Map();
  // Object.create skips field initializers in the real CPU constructor.
  cpu.sourceCrowdProjectionHold=new Map();
  cpu.sourceLastRecoveryAuditTick=new Map();
  cpu.sourceNativeMotionTick=0;
  cpu.b35OptInNativeRefresh=false;
  cpu.b35LastNativeTarget=new Map();
  cpu.b178RealSourceInkRecovery=false;
  cpu.b212NativeLeadEnabled=false;
  cpu.b181OriginalCombatStageRay=null;
  cpu.f4ResearchCombatStageRay=null;
  cpu.f4WholeNavigation=false;
  cpu.f4ShadowGroundedThisTick=new Set();
  cpu.f4ZipRuns=new Map();
  cpu.f4ZipRecovery=new Set();
  cpu.phase14qHumanCrowd=null;
  cpu.stats={cpuTacticalRetargets:0,cpuQaSuspectedStalls:0,
    cpuQaLongestStationarySeconds:0};
  const tick=()=>cpu.fixedUpdate(
    1/60,true,Team.A,new Vec3(10,3,0),false,true,false,false
  );
  return {cpu,bot,agent,foot,destination,tick};
}

// Retired reservation tests remain in the root SOURCE suite. Exercise
// the integrated whole-mesh physical drop and staged rejoin instead.
describe('F4 whole-mesh physical landing and abort integration',()=>{
 const create=(foot:Vec3,target:Vec3,grounded:boolean,elapsed:number)=>{
  const bot:any={id:'A1',team:Team.A,lifeState:'ACTIVE',hp:100,
   position:foot.clone(),mobilityState:'FIRST_DROP_FALL',agent:null,
   jumpCooldownSeconds:0,thinkRemaining:5};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.f4WholeNavigation=true;cpu.bots=[bot];
  cpu.f4Drops=new Map([['A1',{target,verticalSpeed:0,elapsed,center:true}]]);
  cpu.f4ZipRecovery=new Set();cpu.f4VoidCheck=vi.fn(()=>false);
  const agent={resetMoveTarget:vi.fn()};
  cpu.phase14qGroundCollision={
   moveF4WholeDrop:vi.fn(()=>({foot,grounded})),syncRealCpuFoot:vi.fn(),
   sourceFootSupport:vi.fn(()=>grounded?{solidId:'T21_F4_LOCAL_F3L_RESEARCH',point:foot.clone()}:null)
  };
  cpu.navigation={
   auditNavMeshProjection:vi.fn(()=>({success:true,nearestPoint:foot.clone(),distanceMeters:0})),
   addAgent:vi.fn(()=>agent),removeAgent:vi.fn()
  };
  const tick=()=>cpu.updateF4Drop(bot,1/60);
  return {cpu,bot,agent,tick};
 };
 it('reattaches an aborted drop at its supported unchanged takeoff foot',()=>{
  const foot=new Vec3(-2.58,0,3.36),target=new Vec3(-.55,1.5,2.4);
  const {cpu,bot,agent,tick}=create(foot,target,true,1.8);
  tick();
  expect(bot.position).toEqual(foot);
  expect(bot.agent).toBe(agent);
  expect(bot.mobilityState).toBe('FIRST_DROP_REJOIN');
  expect(cpu.navigation.addAgent).toHaveBeenCalledWith(foot);
  tick();tick();tick();
  expect(bot.mobilityState).toBe('GROUND');
  expect(bot.jumpCooldownSeconds).toBe(1.5);
  expect(cpu.f4Drops.size).toBe(0);
  expect(bot.position).toEqual(foot);
 });
 it('does not prematurely finish at another same-height point away from the target',()=>{
  const foot=new Vec3(-1.58,0,3.36),target=new Vec3(-.55,1.5,2.4);
  const {cpu,bot,tick}=create(foot,target,true,.6);
  tick();
  expect(bot.position).toEqual(foot);
  expect(bot.mobilityState).toBe('FIRST_DROP_FALL');
  expect(bot.agent).toBeNull();
  expect(cpu.navigation.addAgent).not.toHaveBeenCalled();
 });
 it('rejects a wrong same-height ledge before the supported abort timeout',()=>{
  const foot=new Vec3(-2.58,1.5,3.36),target=new Vec3(-.55,1.5,2.4);
  const {cpu,bot,tick}=create(foot,target,true,.6);
  tick();
  expect(bot.position).toEqual(foot);
  expect(bot.mobilityState).toBe('FIRST_DROP_FALL');
  expect(cpu.navigation.addAgent).not.toHaveBeenCalled();
 });
 it('admits a real target landing only after staged physical rejoin checks',()=>{
  const foot=new Vec3(-.40,1.5,2.60),target=new Vec3(-.55,1.5,2.4);
  const {cpu,bot,agent,tick}=create(foot,target,true,.6);
  tick();
  expect(bot.agent).toBe(agent);
  expect(bot.mobilityState).toBe('FIRST_DROP_REJOIN');
  tick();tick();
  expect(bot.mobilityState).toBe('FIRST_DROP_REJOIN');
  tick();
  expect(bot.mobilityState).toBe('GROUND');
  expect(bot.jumpCooldownSeconds).toBe(0);
  expect(cpu.f4Drops.size).toBe(0);
  expect(bot.position).toEqual(foot);
 });
 it('cancels staged rejoin if registered physical floor support is lost',()=>{
  const foot=new Vec3(1.4,1.5,-1.84),target=new Vec3(3.8,0,-4.6);
  const {cpu,bot,agent,tick}=create(foot,target,true,1.8);
  tick();
  expect(bot.mobilityState).toBe('FIRST_DROP_REJOIN');
  cpu.phase14qGroundCollision.sourceFootSupport.mockReturnValue(null);
  tick();
  expect(bot.mobilityState).toBe('FIRST_DROP_FALL');
  expect(bot.agent).toBeNull();
  expect(cpu.navigation.removeAgent).toHaveBeenCalledWith(agent);
  expect(cpu.f4Drops.has('A1')).toBe(true);
  expect(bot.position).toEqual(foot);
 });
});

describe('F4 supported fall recovery',()=>{
 it('proposes only the outward direction of steep physical drop contacts',()=>{
  const direction=f4CpuDropEscapeDirection([
   {normal:[.839,.355,-.412]},
   {normal:[-.445,0,-.896]},
   {normal:[0,1,0]}
  ]);
  expect(direction).not.toBeNull();
  expect(direction![0]).toBeGreaterThan(0);
  expect(direction![1]).toBeLessThan(-.4);
  expect(Math.hypot(...direction!)).toBeCloseTo(1,8);
  // B3's live KCC remained airborne against a source normal just above the
  // nominal slope cosine. It may steer away from that contact, never count it
  // as grounded support.
  expect(f4CpuDropEscapeDirection([{normal:[-.701,.65,.343]}]))
   .not.toBeNull();
 });

 it('does not invent an escape from walkable, vertical-only or balanced contacts',()=>{
  expect(f4CpuDropEscapeDirection([
   {normal:[0,1,0]},
   {normal:[.2,0,.2]}
  ])).toBeNull();
  expect(f4CpuDropEscapeDirection([
   {normal:[1,0,0]},
   {normal:[-1,0,0]}
  ])).toBeNull();
 });

 it('resumes KCC gravity for an unjoined CPU mislabeled GROUND without static support',()=>{
  const foot=new Vec3(-2.5,.27194945,3.7925885);
  const agent={id:'STALE_UNJOINED_F4_CROWD',resetMoveTarget:vi.fn()};
  const bot:any={id:'B1',team:Team.B,lifeState:'ACTIVE',hp:100,
   mobilityState:'GROUND',position:foot.clone(),agent};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.f4WholeNavigation=true;cpu.f4Drops=new Map();
  cpu.f4ZipRecovery=new Set();
  cpu.f3dSourceGoals={isLiveRejoinedSourceCpu:vi.fn(()=>false)};
  cpu.sourceLiveNativeMotionGoal=new Map([['B1',{}]]);
  cpu.sourceLastAdmittedRouteGoal=new Map([['B1',new Vec3(1,2,3)]]);
  cpu.sourceCrowdProjectionHold=new Map([['B1',true]]);
  cpu.navigation={removeAgent:vi.fn()};
  cpu.phase14qGroundCollision={
   moveF4WholeDrop:vi.fn(),sourceFootSupport:vi.fn(()=>null)
  };

  expect(cpu.beginF4UnjoinedUnsupportedFall(bot)).toBe(true);
  expect(bot.position).toEqual(foot);
  expect(bot.agent).toBeNull();
  expect(bot.mobilityState).toBe('FIRST_DROP_FALL');
  expect(cpu.navigation.removeAgent).toHaveBeenCalledWith(agent);
  expect(cpu.f4Drops.get('B1')).toMatchObject({
   target:foot,verticalSpeed:0,elapsed:0,center:false
  });
  expect(cpu.sourceLiveNativeMotionGoal.has('B1')).toBe(false);
  expect(cpu.sourceLastAdmittedRouteGoal.has('B1')).toBe(false);
  expect(cpu.sourceCrowdProjectionHold.has('B1')).toBe(false);
 });

 it('rejoins a CPU at its unchanged registered supported foot after an ungrounded KCC step',()=>{
  const foot=new Vec3(-2.1738558,.3550681,3.6062073);
  const target=new Vec3(-3.3,0,4.15);
  const crowdAgent={id:'REJOINED_F4_NATIVE_CROWD',resetMoveTarget:vi.fn()};
  const bot:any={id:'B2',team:Team.B,lifeState:'ACTIVE',hp:100,
   mobilityState:'FIRST_DROP_FALL',position:foot.clone(),agent:null,
   jumpCooldownSeconds:0,thinkRemaining:8};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.bots=[bot];cpu.f4WholeNavigation=true;
  cpu.f4Drops=new Map([['B2',{target,verticalSpeed:-24,elapsed:42.8,center:true}]]);
  cpu.f4ZipRecovery=new Set();
  cpu.f4VoidCheck=vi.fn(()=>false);
  cpu.sourceLiveNativeMotionGoal=new Map([['B2',{}]]);
  cpu.sourceLastAdmittedRouteGoal=new Map([['B2',new Vec3(0,0,0)]]);
  cpu.sourceCrowdProjectionHold=new Map([['B2',true]]);
  cpu.navigation={
   removeAgent:vi.fn(),addAgent:vi.fn(()=>crowdAgent),
   auditNavMeshProjection:vi.fn(()=>({success:true,
    nearestPoint:{x:foot.x,y:foot.y+.1358334,z:foot.z},
    distanceMeters:.1358334}))
  };
  cpu.phase14qGroundCollision={
   moveF4WholeDrop:vi.fn(()=>({foot:{x:foot.x,y:foot.y,z:foot.z},grounded:false})),
   syncRealCpuFoot:vi.fn(),
   sourceFootSupport:vi.fn(()=>({solidId:'T21_F4_LOCAL_F3L_RESEARCH',point:foot.clone()}))
  };

  expect(cpu.updateF4Drop(bot,1/60)).toBe(true);
  expect(bot.position).toEqual(foot);
  expect(bot.agent).toBe(crowdAgent);
  expect(bot.mobilityState).toBe('FIRST_DROP_REJOIN');
  expect(cpu.f4Drops.size).toBe(1);
  expect(cpu.f4Drops.get('B2').rejoinStableFrames).toBe(0);
  cpu.updateF4Drop(bot,1/60);
  cpu.updateF4Drop(bot,1/60);
  expect(bot.mobilityState).toBe('FIRST_DROP_REJOIN');
  cpu.updateF4Drop(bot,1/60);
  expect(bot.mobilityState).toBe('GROUND');
  expect(cpu.f4Drops.size).toBe(0);
  expect(bot.jumpCooldownSeconds).toBe(1.5);
  expect(cpu.navigation.auditNavMeshProjection).toHaveBeenCalledWith(foot);
  expect(cpu.phase14qGroundCollision.sourceFootSupport).toHaveBeenCalled();
 });

 it('rejoins an unchanged KCC foot through the same-floor F4 projection gate',()=>{
  const foot=new Vec3(2.0787044,.0753777,-3.6372455);
  const target=new Vec3(3.8,0,-4.6);
  const projected={x:foot.x+.18,y:foot.y+.42,z:foot.z-.12};
  const crowdAgent={id:'SAME_FLOOR_F4_PROJECTION',resetMoveTarget:vi.fn()};
  const bot:any={id:'A2',team:Team.A,lifeState:'ACTIVE',hp:100,
   mobilityState:'FIRST_DROP_FALL',position:foot.clone(),agent:null,
   jumpCooldownSeconds:0,thinkRemaining:8};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.bots=[bot];cpu.f4WholeNavigation=true;
  cpu.f4Drops=new Map([['A2',{target,verticalSpeed:0,elapsed:15.2,center:false}]]);
  cpu.f4ZipRecovery=new Set();
  cpu.f4VoidCheck=vi.fn(()=>false);
  cpu.navigation={
   addAgent:vi.fn(()=>crowdAgent),
   auditNavMeshProjection:vi.fn(()=>({success:true,nearestPoint:projected,
    distanceMeters:.47}))
  };
  cpu.phase14qGroundCollision={
   moveF4WholeDrop:vi.fn(()=>({foot:{x:foot.x,y:foot.y,z:foot.z},grounded:false})),
   syncRealCpuFoot:vi.fn(),
   sourceFootSupport:vi.fn(()=>({solidId:'T21_F4_LOCAL_F3L_RESEARCH',point:foot.clone()})),
   canRejoinF4WholeProjection:vi.fn(()=>true)
  };

  expect(cpu.updateF4Drop(bot,1/60)).toBe(true);
  expect(bot.position).toEqual(foot);
  expect(bot.agent).toBe(crowdAgent);
  expect(bot.mobilityState).toBe('FIRST_DROP_REJOIN');
  expect(cpu.phase14qGroundCollision.canRejoinF4WholeProjection)
   .toHaveBeenCalledWith(foot,projected);
  cpu.updateF4Drop(bot,1/60);
  cpu.updateF4Drop(bot,1/60);
  cpu.updateF4Drop(bot,1/60);
  expect(bot.mobilityState).toBe('GROUND');
  expect(bot.position).toEqual(foot);
  expect(cpu.f4Drops.size).toBe(0);
 });

 it('rejects NavMesh target proximity without KCC landing or registered support',()=>{
  const foot=new Vec3(2.6258759,3.076669,-53.691444);
  const target=new Vec3(2.6258759,3.1000023,-53.691444);
  const bot:any={id:'B2',team:Team.B,lifeState:'ACTIVE',hp:100,
   mobilityState:'FIRST_DROP_FALL',position:foot.clone(),agent:null,
   jumpCooldownSeconds:0,thinkRemaining:8};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.bots=[bot];cpu.f4WholeNavigation=true;
  cpu.f4Drops=new Map([['B2',{target,verticalSpeed:-24,elapsed:114.1,center:false}]]);
  cpu.f4VoidCheck=vi.fn(()=>false);
  cpu.navigation={
   addAgent:vi.fn(()=>({resetMoveTarget:vi.fn()})),
   auditNavMeshProjection:vi.fn(()=>({success:true,
    nearestPoint:{x:foot.x,y:target.y,z:foot.z},distanceMeters:0}))
  };
  cpu.phase14qGroundCollision={
   moveF4WholeDrop:vi.fn(()=>({foot:{x:foot.x,y:foot.y,z:foot.z},grounded:false})),
   syncRealCpuFoot:vi.fn(),sourceFootSupport:vi.fn(()=>null)
  };
  expect(cpu.updateF4Drop(bot,1/60)).toBe(true);
  expect(bot.mobilityState).toBe('FIRST_DROP_FALL');
  expect(bot.agent).toBeNull();
  expect(cpu.f4Drops.size).toBe(1);
  expect(cpu.navigation.addAgent).not.toHaveBeenCalled();
  expect(cpu.navigation.auditNavMeshProjection).not.toHaveBeenCalled();
 });

 it('allows a wider F4 seam only through its same-original-floor ray gate',()=>{
  const foot=new Vec3(-2.0187425,.1346616,3.1197644);
  const projected={x:-2.3301952,y:.5,z:3.2874689};
  const bot:any={id:'A1',position:foot};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.phase14qGroundCollision={
   canRejoinF4WholeProjection:vi.fn(()=>false),
   canRejoinF4SameFloorSeamProjection:vi.fn(()=>true)
  };

  expect(cpu.f4ProjectionMatchesSupportedFoot(bot,projected)).toBe(true);
  expect(cpu.phase14qGroundCollision.canRejoinF4SameFloorSeamProjection)
   .toHaveBeenCalledWith('A1',foot,projected);
 });

 it('rejects a wider seam when its same-original-floor ray gate fails',()=>{
  const foot=new Vec3(-2.0187425,.1346616,3.1197644);
  const projected={x:-2.3301952,y:.5,z:3.2874689};
  const bot:any={id:'A1',position:foot};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.phase14qGroundCollision={
   canRejoinF4WholeProjection:vi.fn(()=>false),
   canRejoinF4SameFloorSeamProjection:vi.fn(()=>false)
  };

  expect(cpu.f4ProjectionMatchesSupportedFoot(bot,projected)).toBe(false);
  expect(cpu.phase14qGroundCollision.canRejoinF4SameFloorSeamProjection)
   .toHaveBeenCalledWith('A1',foot,projected);
 });

 it('stages generic F4 fall rejoin at the unchanged foot after three supported frames',()=>{
  const foot=new Vec3(-2.6140556,.2704139,3.5652459);
  const projected={x:foot.x+.12,y:foot.y+.38,z:foot.z-.14};
  const agent={id:'GENERIC_F4_SUPPORTED_REJOIN',resetMoveTarget:vi.fn()};
  const bot:any={id:'B3',team:Team.B,lifeState:'ACTIVE',hp:100,
   mobilityState:'FIRST_DROP_FALL',position:foot.clone(),agent:null,
   rejoinPhysicalLandingFoot:foot.clone(),rejoinStableFrames:0,
   rejoinElapsedFrames:0,rejoinRetryCount:0};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.f4WholeNavigation=true;cpu.f4Drops=new Map();cpu.f4ZipRecovery=new Set();
  cpu.navigation={addAgent:vi.fn(()=>agent),removeAgent:vi.fn(),auditNavMeshProjection:vi.fn(()=>({
   success:true,nearestPoint:projected,distanceMeters:.43
  }))};
  cpu.phase14eFirstDrop={cancel:vi.fn()};
  cpu.phase14qGroundCollision={
   sourceFootSupport:vi.fn(()=>({solidId:'T21_F4_LOCAL_F3L_RESEARCH',point:foot.clone()})),
   canRejoinF4WholeProjection:vi.fn(()=>true)
  };

  expect(cpu.tryRejoinF4SupportedFirstDrop(bot,{landed:false})).toBe(false);
  expect(cpu.tryRejoinF4SupportedFirstDrop(bot,{landed:false})).toBe(false);
  expect(bot.mobilityState).toBe('FIRST_DROP_FALL');
  expect(cpu.tryRejoinF4SupportedFirstDrop(bot,{landed:false})).toBe(true);
  expect(bot.position).toEqual(foot);
  expect(bot.agent).toBe(agent);
  expect(bot.mobilityState).toBe('FIRST_DROP_REJOIN');
  expect(cpu.navigation.addAgent).toHaveBeenCalledWith(foot);
  expect(agent.resetMoveTarget).toHaveBeenCalledOnce();
  expect(cpu.phase14eFirstDrop.cancel).toHaveBeenCalledWith('B3');
  expect(cpu.phase14qGroundCollision.canRejoinF4WholeProjection)
   .toHaveBeenCalledWith(foot,projected);
  // A .38m vertical projection is legal on this verified F4 floor
  // but cannot settle through the obsolete .20m generic Crowd gate.
  expect(cpu.f4Drops.get('B3')).toMatchObject({rejoining:true,rejoinStableFrames:0});
  expect(cpu.updateF4Drop(bot,1/60)).toBe(true);
  expect(cpu.updateF4Drop(bot,1/60)).toBe(true);
  expect(bot.mobilityState).toBe('FIRST_DROP_REJOIN');
  expect(cpu.updateF4Drop(bot,1/60)).toBe(true);
  expect(bot.mobilityState).toBe('GROUND');
  expect(bot.position).toEqual(foot);
  expect(bot.jumpCooldownSeconds).toBe(1.5);
  expect(cpu.f4Drops.size).toBe(0);
 });

 it('keeps a supported generic fall unjoined when the projection is another floor',()=>{
  const foot=new Vec3(-2.6140556,.2704139,3.5652459);
  const agent={resetMoveTarget:vi.fn()};
  const bot:any={id:'B3',team:Team.B,lifeState:'ACTIVE',hp:100,
   mobilityState:'FIRST_DROP_FALL',position:foot.clone(),agent:null,
   rejoinPhysicalLandingFoot:foot.clone(),rejoinStableFrames:0};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.f4WholeNavigation=true;
  cpu.navigation={addAgent:vi.fn(()=>agent),auditNavMeshProjection:vi.fn(()=>({
   success:true,nearestPoint:{x:foot.x,y:foot.y+1.2,z:foot.z},distanceMeters:1.2
  }))};
  cpu.phase14eFirstDrop={cancel:vi.fn()};
  cpu.phase14qGroundCollision={
   sourceFootSupport:vi.fn(()=>({solidId:'T21_F4_LOCAL_F3L_RESEARCH',point:foot.clone()})),
   canRejoinF4WholeProjection:vi.fn(()=>false)
  };

  for(let i=0;i<5;i++)
   expect(cpu.tryRejoinF4SupportedFirstDrop(bot,{landed:false})).toBe(false);
  expect(bot.position).toEqual(foot);
  expect(bot.mobilityState).toBe('FIRST_DROP_FALL');
  expect(bot.agent).toBeNull();
  expect(cpu.navigation.addAgent).not.toHaveBeenCalled();
  expect(cpu.phase14eFirstDrop.cancel).not.toHaveBeenCalled();
 });

 it('retries a 12-frame stalled seam drop through full-stage KCC without moving its foot',()=>{
  const foot=new Vec3(-2.5240212,.2712685,3.7476391);
  const bot:any={id:'B1',team:Team.B,lifeState:'ACTIVE',hp:100,
   mobilityState:'FIRST_DROP_FALL',position:foot.clone(),agent:null,
   rejoinPhysicalLandingFoot:foot.clone(),rejoinStableFrames:0};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.f4WholeNavigation=true;cpu.f4Drops=new Map();
  cpu.phase14eFirstDrop={cancel:vi.fn()};
  cpu.phase14qGroundCollision={
   moveF4WholeDrop:vi.fn(),
   f4WholeRegisteredFloorBelow:vi.fn(()=>true)
  };

  for(let i=0;i<11;i++)
   expect(cpu.retryStalledF4FirstDropOnWholeStage(bot,{stepMeters:0})).toBe(false);
  expect(bot.position).toEqual(foot);
  expect(cpu.f4Drops.size).toBe(0);
  expect(cpu.retryStalledF4FirstDropOnWholeStage(bot,{stepMeters:0})).toBe(true);
  expect(bot.position).toEqual(foot);
  expect(bot.mobilityState).toBe('FIRST_DROP_FALL');
  expect(bot.agent).toBeNull();
  expect(cpu.f4Drops.get('B1')).toMatchObject({
   target:foot,verticalSpeed:0,elapsed:0,center:false
  });
  expect(cpu.phase14eFirstDrop.cancel).toHaveBeenCalledWith('B1');
  expect(cpu.phase14qGroundCollision.f4WholeRegisteredFloorBelow)
   .toHaveBeenCalledTimes(12);
 });

 it('keeps the 12-frame fall retry independent of failed supported rejoin in the live call order',()=>{
  const foot=new Vec3(-2.5,.27,3.75);
  const bot:any={id:'B1',team:Team.B,lifeState:'ACTIVE',hp:100,
   mobilityState:'FIRST_DROP_FALL',position:foot.clone(),agent:null,
   rejoinPhysicalLandingFoot:foot.clone(),rejoinStableFrames:0};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.f4WholeNavigation=true;cpu.f4Drops=new Map();
  cpu.phase14eFirstDrop={cancel:vi.fn()};
  cpu.navigation={auditNavMeshProjection:vi.fn(()=>({
   success:false,nearestPoint:null,distanceMeters:null
  })),addAgent:vi.fn()};
  cpu.phase14qGroundCollision={moveF4WholeDrop:vi.fn(),
   sourceFootSupport:vi.fn(()=>null),
   f4WholeRegisteredFloorBelow:vi.fn(()=>true)};
  for(let i=0;i<12;i++){
   expect(cpu.tryRejoinF4SupportedFirstDrop(bot,{landed:false})).toBe(false);
   expect(cpu.retryStalledF4FirstDropOnWholeStage(bot,{stepMeters:0})).toBe(i===11);
  }
  expect(cpu.f4Drops.get('B1').target).toEqual(foot);
  expect(bot.position).toEqual(foot);
  expect(cpu.navigation.addAgent).not.toHaveBeenCalled();
  expect(cpu.phase14eFirstDrop.cancel).toHaveBeenCalledOnce();
  expect(bot.f4FirstDropStall).toBeUndefined();
 });

 it('does not double-count a supported rejoin frame through the fall stall probe',()=>{
  const foot=new Vec3(-2.5,.27,3.75),agent={resetMoveTarget:vi.fn()};
  const bot:any={id:'B1',team:Team.B,lifeState:'ACTIVE',hp:100,
   mobilityState:'FIRST_DROP_FALL',position:foot.clone(),agent:null,
   rejoinPhysicalLandingFoot:foot.clone(),rejoinStableFrames:0};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.f4WholeNavigation=true;cpu.f4Drops=new Map();
  cpu.phase14eFirstDrop={cancel:vi.fn()};
  cpu.navigation={auditNavMeshProjection:vi.fn(()=>({
   success:true,nearestPoint:foot.clone(),distanceMeters:0
  })),addAgent:vi.fn(()=>agent)};
  cpu.phase14qGroundCollision={moveF4WholeDrop:vi.fn(),
   sourceFootSupport:vi.fn(()=>({solidId:'T21_F4_LOCAL_F3L_RESEARCH',point:foot.clone()})),
   f4WholeRegisteredFloorBelow:vi.fn(()=>true)};
  for(let i=0;i<2;i++){
   expect(cpu.tryRejoinF4SupportedFirstDrop(bot,{landed:false})).toBe(false);
   expect(cpu.retryStalledF4FirstDropOnWholeStage(bot,{stepMeters:0})).toBe(false);
   expect(bot.rejoinStableFrames).toBe(i+1);
   expect(bot.f4FirstDropStall.frames).toBe(i+1);
  }
  expect(cpu.tryRejoinF4SupportedFirstDrop(bot,{landed:false})).toBe(true);
  expect(bot.agent).toBe(agent);
  expect(bot.position).toEqual(foot);
  expect(bot.f4FirstDropStall).toBeUndefined();
  expect(cpu.f4Drops.get('B1')).toMatchObject({rejoining:true,rejoinStableFrames:0});
 });

 it('resets a stationary fall streak on real motion or invalid step evidence',()=>{
  const foot=new Vec3(-2.5,.27,3.75);
  const bot:any={id:'B1',position:foot.clone(),rejoinStableFrames:2};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.f4WholeNavigation=true;cpu.f4Drops=new Map();
  cpu.phase14eFirstDrop={cancel:vi.fn()};
  cpu.phase14qGroundCollision={moveF4WholeDrop:vi.fn(),
   f4WholeRegisteredFloorBelow:vi.fn(()=>true)};
  for(let i=0;i<11;i++)expect(cpu.retryStalledF4FirstDropOnWholeStage(bot,{stepMeters:0})).toBe(false);
  expect(cpu.retryStalledF4FirstDropOnWholeStage(bot,{stepMeters:.003})).toBe(false);
  expect(bot.f4FirstDropStall).toBeUndefined();
  expect(bot.rejoinStableFrames).toBe(2);
  expect(cpu.retryStalledF4FirstDropOnWholeStage(bot,{stepMeters:0})).toBe(false);
  expect(cpu.retryStalledF4FirstDropOnWholeStage(bot,{stepMeters:NaN})).toBe(false);
  expect(bot.f4FirstDropStall).toBeUndefined();
  expect(cpu.f4Drops.size).toBe(0);
 });

 it('does not retry a stalled drop without an original floor directly below',()=>{
  const foot=new Vec3(-2.5240212,.2712685,3.7476391);
  const bot:any={id:'B1',team:Team.B,lifeState:'ACTIVE',hp:100,
   mobilityState:'FIRST_DROP_FALL',position:foot.clone(),agent:null,
   rejoinPhysicalLandingFoot:foot.clone(),rejoinStableFrames:7};
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.f4WholeNavigation=true;cpu.f4Drops=new Map();
  cpu.phase14eFirstDrop={cancel:vi.fn()};
  cpu.phase14qGroundCollision={
   moveF4WholeDrop:vi.fn(),
   f4WholeRegisteredFloorBelow:vi.fn(()=>false)
  };

  for(let i=0;i<15;i++)
   expect(cpu.retryStalledF4FirstDropOnWholeStage(bot,{stepMeters:0})).toBe(false);
  expect(bot.position).toEqual(foot);
  expect(bot.mobilityState).toBe('FIRST_DROP_FALL');
  expect(cpu.f4Drops.size).toBe(0);
  expect(cpu.phase14eFirstDrop.cancel).not.toHaveBeenCalled();
 });
});

describe('SOURCE human-to-CPU live hit eligibility remains guarded',()=>{
 const live=(state:'GROUND'|'FIRST_DROP_FALL'|'JUMP_TRAVEL',hp=100,
  rejoined=true,lifeState:'ACTIVE'|'SPLATTED'='ACTIVE')=>{
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  cpu.f3dSourceGoals={isLiveRejoinedSourceCpu:vi.fn(()=>rejoined)};
  cpu.f4WholeNavigation=false;
  const bot:any={id:'B2',hp,lifeState,mobilityState:state,
   position:new Vec3(0,1,0)};
  return cpu.liveSourceCombatOpponent(bot);
 };
 it('allows a genuinely rejoined living SOURCE ground enemy',()=>{
  expect(live('GROUND')).toBe(true);
  expect(live('GROUND',100,false)).toBe(false);
 });
 it('holds dead, unjoined and non-F4 airborne source enemies',()=>{
  expect(live('GROUND',0)).toBe(false);
  expect(live('GROUND',100,true,'SPLATTED')).toBe(false);
  expect(live('FIRST_DROP_FALL')).toBe(false);
  expect(live('JUMP_TRAVEL')).toBe(false);
 });
});

describe('T21 V28 original Rapier supported foot -> genuine CPU tactical native goal',()=>{
  it('reissues actual original NavMesh goal at B2 .244m physical ramp support',()=>{
    const {cpu,bot,agent,destination,tick,foot}=fixture(.24438563346862807);
    tick();
    expect(agent.requestMoveTarget).toHaveBeenCalledOnce();
    expect(agent.requestMoveTarget.mock.calls[0]?.[0]).toMatchObject({
      x:destination.x,y:destination.y,z:destination.z
    });
    expect(cpu.sourceLastAdmittedRouteGoal.get('B2')).toEqual(destination);
    expect(cpu.sourceLiveNativeMotionGoal.get('B2')).toEqual({
      agent,goal:destination
    });
    expect(cpu.qaContinuity.observe.mock.lastCall?.[1]?.[0]?.expectsMotion)
      .toBe(true);
    expect(cpu.qaMotionGoals.get('B2')).toEqual(destination);
    expect(bot.position).toEqual(foot); // actor foot was never invented/moved
    expect(cpu.navigation.auditPath).toHaveBeenCalledOnce();
    expect(cpu.phase14qGroundCollision.auditGroundStep).toHaveBeenCalledOnce();
  });
  it('also recovers B4 .222m real supported original ramp foot',()=>{
    const {agent,tick}=fixture(.22215840578079238);
    tick();
    expect(agent.requestMoveTarget).toHaveBeenCalledOnce();
  });
  it('keeps a 0.251m physical support or failed original native route in HOLD',()=>{
    for(const [gap,startSnap] of ([
      [.251,0],[.24438563346862807,.201]
    ] as const)){
      const {agent,tick,cpu}=fixture(gap,startSnap);
      tick();
      expect(agent.requestMoveTarget).not.toHaveBeenCalled();
      expect(agent.resetMoveTarget).toHaveBeenCalledOnce();
      expect(cpu.sourceLastAdmittedRouteGoal.has('B2')).toBe(false);
      expect(cpu.sourceLiveNativeMotionGoal.has('B2')).toBe(false);
      expect(cpu.qaMotionGoals.has('B2')).toBe(false);
    }
  });
  it('clears historical MOVEMENT goal when SOURCE withholds its next goal',()=>{
    const {cpu,agent,tick}=fixture(.23);
    cpu.sourceLastAdmittedRouteGoal.set('B2',new Vec3(3,3,-42));
    cpu.f3dSourceGoals.chooseSourceGoal=vi.fn(()=>false);
    tick();
    expect(agent.requestMoveTarget).not.toHaveBeenCalled();
    expect(agent.resetMoveTarget).toHaveBeenCalledOnce();
    expect(cpu.sourceLastAdmittedRouteGoal.has('B2')).toBe(false);
    expect(cpu.sourceLiveNativeMotionGoal.has('B2')).toBe(false);
  });
  it('rejects a different-height Crowd endpoint even after TRUE native route audit passes',()=>{
    const {cpu,bot,agent,foot,tick}=fixture(.23);
    // Recast closestPoint is a NEW second query, not proof of the
    // previously audited terminal: wrong vertical layer must HOLD.
    cpu.navigation.auditNavMeshProjection=vi.fn((p:Vec3)=>({
      success:true,
      nearestPoint:{x:p.x,y:p.y+2.4,z:p.z},
      distanceMeters:2.4
    }));
    tick();
    expect(cpu.navigation.auditPath).toHaveBeenCalledOnce();
    expect(agent.requestMoveTarget).not.toHaveBeenCalled();
    expect(agent.resetMoveTarget).toHaveBeenCalledOnce();
    expect(cpu.sourceLastAdmittedRouteGoal.has('B2')).toBe(false);
    expect(cpu.sourceLiveNativeMotionGoal.has('B2')).toBe(false);
    expect(cpu.qaContinuity.observe.mock.lastCall?.[1]?.[0]?.expectsMotion)
      .toBe(false);
    expect(bot.position).toEqual(foot);
  });
  it('after true KCC reset preserves paid ink heading without reporting a live movement stall',()=>{
    const {cpu,bot,agent,foot,destination,tick}=fixture(.23);
    tick();
    expect(cpu.sourceLiveNativeMotionGoal.has('B2')).toBe(true);
    cpu.reconcileBlockedT21F2CrowdProxy(bot);
    expect(agent.resetMoveTarget).toHaveBeenCalledOnce();
    expect(cpu.qaMotionGoals.get('B2')).toEqual(destination);
    expect(cpu.sourceLiveNativeMotionGoal.has('B2')).toBe(false);
    // The next physical tick has no fresh authorized move submission;
    // it MUST NOT count stationary ink aim as pending Crowd movement.
    bot.thinkRemaining=1;
    tick();
    expect(cpu.qaContinuity.observe.mock.lastCall?.[1]?.[0]?.expectsMotion)
      .toBe(false);
    expect(bot.position).toEqual(foot);
  });
  it('does not misread old-agent native target as current after a real agent replacement',()=>{
    const {cpu,bot,agent,tick}=fixture(.23);
    tick();
    expect(cpu.sourceLiveNativeMotionGoal.get('B2')?.agent).toBe(agent);
    bot.agent={
      ...agent,requestMoveTarget:vi.fn(),resetMoveTarget:vi.fn()
    };
    bot.thinkRemaining=1;
    tick();
    expect(cpu.qaContinuity.observe.mock.lastCall?.[1]?.[0]?.expectsMotion)
      .toBe(false);
    expect(bot.agent.requestMoveTarget).not.toHaveBeenCalled();
    // A later SOURCE think reaudits the genuine physical foot and only
    // then grants a NEW agent its native movement request.
    bot.thinkRemaining=0;
    tick();
    expect(bot.agent.requestMoveTarget).toHaveBeenCalledOnce();
    expect(cpu.sourceLiveNativeMotionGoal.get('B2')?.agent).toBe(bot.agent);
  });

  it('does not turn failed native projection into an imaginary Crowd request',()=>{
    const {cpu,agent,tick}=fixture(.23);
    cpu.navigation.auditNavMeshProjection=vi.fn(()=>({
      success:false,nearestPoint:null,distanceMeters:null
    }));
    tick();
    expect(cpu.navigation.auditPath).toHaveBeenCalledOnce();
    expect(agent.requestMoveTarget).not.toHaveBeenCalled();
    expect(cpu.sourceLastAdmittedRouteGoal.size).toBe(0);
    expect(cpu.sourceLiveNativeMotionGoal.size).toBe(0);
  });
  it('submits the native-projected SAME-layer endpoint after strict SOURCE audit',()=>{
    const {cpu,agent,destination,tick}=fixture(.23);
    const endpoint={x:destination.x+.1,y:destination.y,z:destination.z};
    cpu.navigation.auditNavMeshProjection=vi.fn(()=>({
      success:true,nearestPoint:endpoint,distanceMeters:.1
    }));
    tick();
    expect(agent.requestMoveTarget).toHaveBeenCalledOnce();
    expect(agent.requestMoveTarget.mock.calls[0]?.[0]).toEqual(endpoint);
    expect(cpu.sourceLastAdmittedRouteGoal.get('B2')).toEqual(destination);
    expect(cpu.sourceLiveNativeMotionGoal.get('B2')?.goal)
      .toEqual(new Vec3(endpoint.x,endpoint.y,endpoint.z));
    expect(cpu.qaContinuity.observe.mock.lastCall?.[1]?.[0]?.expectsMotion)
      .toBe(true);
  });

});
