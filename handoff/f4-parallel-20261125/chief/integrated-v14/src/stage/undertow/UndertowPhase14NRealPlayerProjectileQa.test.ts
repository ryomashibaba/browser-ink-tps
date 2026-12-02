import {Entity,Vec3} from 'playcanvas';
import {afterEach,beforeAll,describe,expect,it,vi} from 'vitest';
import {CombatTargetSystem} from '../../combat/CombatTargetSystem';
import {PlayerResources} from '../../combat/PlayerResources';
import {PerformanceStats} from '../../core/PerformanceStats';
import {GameplayInkSystem} from '../../ink/GameplayInkSystem';
import {PaintEventType,PaintSource,SurfaceFlags,Team} from '../../ink/types';
import type {PlayerInput} from '../../input/PlayerInput';
import type {ThirdPersonCamera} from '../../camera/ThirdPersonCamera';
import {initializeRapier,RapierStagePhysics} from '../../physics/RapierStagePhysics';
import {PLAYER_CHARACTER_PHYSICS} from '../../player/PlayerCharacterPhysics';
import {PlayerController} from '../../player/PlayerController';
import {ProjectileSystem} from '../../projectile/ProjectileSystem';
import {DEFAULT_WEAPON_ID} from '../../weapons/WeaponCatalog';
import {defineTestSurfaces,PRODUCTION_STAGE_DEFINITION} from '../TestStage';
import {undertowT21dConnectivityQaStage} from './UndertowSpillwayConnectivityQa';
import {UNDERTOW_T21D_PARTIAL_BLOCKOUT_GEOMETRY as freeze}
 from './UndertowSpillwayBlockoutGeometry';
import {nearestT21SourceSupportedLanding} from './UndertowPhase14ECpuHandoff';
import type {PaintRequest} from '../../ink/PaintCoordinator';
import type {CpuFireRequest} from '../../ai/CpuAgentSystem';

const DT=1/60;
const stage=undertowT21dConnectivityQaStage();
const landingSolid=stage.solids.find(s=>
 s.id==='UndertowT21D:first-drop-landing-negative-z')!;
const originalLink=stage.navigationLinks!.find(l=>l.id==='first-drop-negative-z-3')!;
function sourceFoot(){
  return nearestT21SourceSupportedLanding(landingSolid,{
    x:originalLink.start[0],y:originalLink.start[1],z:originalLink.start[2]
  });
}
function qaWorld(rampId?:string){
  const stats=new PerformanceStats();
  const physics=new RapierStagePhysics(DT,stage);
  physics.step();
  const ink=new GameplayInkSystem();
  const surfaces=defineTestSurfaces(ink,stage);
  const root=new Entity('T21_PHASE14N_REAL_PLAYER_AND_PROJECTILE');
  const app={root} as never;
  let move=0;
  let squid=false;
  const input={
    get moveX(){return 0;},
    get moveY(){return move;},
    get squidHeld(){return squid;},
    get jumpHeld(){return false;},
    get sourceLiveInputAvailable(){return true;},
    // Real SOURCE KCC consumes one physical 60Hz input frame, not T20
    // live getters. Restore both native methods to this legacy fixture.
    consumeMoveAxesForPlayerTick(){return {x:0,y:move};},
    consumeSquidHeldForPlayerTick(){return squid;},
    consumeJump(){return false;}
  } as PlayerInput;
  const camera={getFlatForward:(out:Vec3)=>out.set(0,0,1)} as ThirdPersonCamera;
  const player=new PlayerController(app,physics,input,camera,ink,stats);
  player.setTeam(Team.A);
  const ramp=surfaces.find(s=>s.id===rampId);
  const landing=ramp
    ? ramp.localToWorld(ramp.widthMeters*.5,16*ramp.cellSize+.005)
        .sub(ramp.normal.clone().mulScalar(.002))
    : sourceFoot();
  if(ramp)player.setNativeSourceGroundInkGuard(true,stage.paintSurfaces);
  player.teleport(new Vec3(
    landing.x,landing.y+PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters+.15,
    landing.z
  ));
  function tickPlayer(){
    player.computeFixed(DT);
    physics.step();
    player.syncAfterPhysics(DT);
  }
  return {stats,physics,ink,surfaces,app,player,landing,tickPlayer,
    setMove:(v:number)=>{move=v;},setSquid:(v:boolean)=>{squid=v;}};
}
beforeAll(async()=>{await initializeRapier();});
afterEach(()=>vi.restoreAllMocks());

describe('T21 Phase14N original-source real PlayerController and actual CPU projectile path',()=>{
 it('lands a real player HUMAN capsule on the ORIGINAL masked first-drop collider at 60 Hz',()=>{
  vi.spyOn(Entity.prototype,'addComponent').mockImplementation(()=>null as never);
  const w=qaWorld();
  const before=w.player.getPosition();
  for(let i=0;i<90;i++)w.tickPlayer();
  const after=w.player.getPosition();
  const physicalFootY=after.y-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
  expect(before.y).toBeGreaterThan(after.y);
  expect(Math.abs(physicalFootY-w.landing.y)).toBeLessThan(.13);
  expect(w.stats.playerGrounded).toBe(true);
  expect(w.stats.playerCollider).toBe('CAPSULE');
  expect(w.player.currentMode).toBe('HUMAN');
  expect(w.ink.sampleWorld(
    new Vec3(after.x,w.landing.y+.04,after.z),.3,SurfaceFlags.Paintable
  )).not.toBeNull();
  const start=after.clone();
  w.setMove(.65);
  for(let i=0;i<12;i++)w.tickPlayer();
  const walked=w.player.getPosition();
  expect(walked.distance(start)).toBeGreaterThan(.01);
  expect(walked.distance(start)).toBeLessThan(1.5);
  expect(Number.isFinite(walked.y)).toBe(true);
  expect(stage.solids).toHaveLength(25);
  expect(stage.paintSurfaces).toHaveLength(17);
  expect(stage.navigationLinks).toHaveLength(26);
  expect(freeze.activationReady).toBe(false);
  expect(PRODUCTION_STAGE_DEFINITION.metadata.id).toBe('inkworks-junction');
  console.log('T21_PHASE14N_ACTUAL_PLAYER_KCC_SOURCE_FLOOR_PASS',JSON.stringify({
    originalSupport:landingSolid.id,footStart:before.y-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,
    physicalFootY,sourceFloorY:w.landing.y,grounded:w.stats.playerGrounded,
    moveMeters:walked.distance(start),mode:w.player.currentMode,
    sourceColliders:25,sourceInkSurfaces:17,sourceNavLinks:26,
    activationAuthorized:false
  }));
 });
 it('routes an actual ballistic CPU projectile into an original-source-grounded physical player and applies real HP damage',()=>{
  vi.spyOn(Entity.prototype,'addComponent').mockImplementation(()=>null as never);
  const w=qaWorld();
  for(let i=0;i<75;i++)w.tickPlayer();
  const playerBody=w.player.getPosition();
  const foot=w.landing;
  const directions=[new Vec3(1,0,0),new Vec3(-1,0,0),
    new Vec3(0,0,1),new Vec3(0,0,-1),
    new Vec3(.707,0,.707),new Vec3(-.707,0,.707),
    new Vec3(.707,0,-.707),new Vec3(-.707,0,-.707)];
  const candidate=directions.map(v=>{
    const point=new Vec3(playerBody.x+v.x*1.35,playerBody.y,playerBody.z+v.z*1.35);
    const ink=w.ink.sampleWorld(new Vec3(point.x,foot.y+.06,point.z),
      .34,SurfaceFlags.Paintable);
    const blocker=w.physics.castStageSegment(point,playerBody,'ink-projectile');
    return {point,ink,blocker};
  }).find(x=>x.ink&&!x.blocker);
  expect(candidate,'must find actual source-supported clear firing segment').toBeDefined();
  const origin=candidate!.point;
  const resources=new PlayerResources(w.stats);
  const paints:PaintRequest[]=[];
  const coordinator={enqueue:(request:PaintRequest)=>paints.push(request)};
  const combat=new CombatTargetSystem(w.app,w.stats);
  const feedback={updateChargeVisual:vi.fn(),shot:vi.fn(),impact:vi.fn(),
    stringerFuse:vi.fn(),stringerBurst:vi.fn(),melee:vi.fn(),beam:vi.fn()};
  const cpu={useF4CommittedMainQuery:vi.fn(),findNearestCombatHit:()=>null,applyAreaDamage:()=>0,
    applyProjectileHit:()=>null};
  const projectiles=new ProjectileSystem(
    w.app,w.surfaces,w.physics,coordinator as never,resources,combat,
    cpu as never,feedback as never,w.stats
  );
  const request:CpuFireRequest={
    sourceId:'B1',team:Team.B,origin:origin.clone(),
    bodyPosition:new Vec3(origin.x,foot.y,origin.z),
    target:playerBody.clone(),weaponId:DEFAULT_WEAPON_ID,
    charge:0,action:'PROJECTILE'
  };
  projectiles.queueCpuShot(request);
  const oldHp=resources.currentHp;
  for(let i=0;i<55 && resources.currentHp===oldHp;i++){
    projectiles.fixedUpdate(DT,false,false,playerBody,
      new Vec3(0,0,1),Team.A,playerBody,false,true);
  }
  expect(resources.currentHp).toBeLessThan(oldHp);
  expect(w.stats.cpuPlayerHits).toBeGreaterThanOrEqual(1);
  expect(w.stats.projectileImpacts).toBeGreaterThanOrEqual(1);
  expect(feedback.shot).toHaveBeenCalled();
  for(const paint of paints){
    expect(stage.paintSurfaces.some(s=>s.id===paint.surfaceId)).toBe(true);
  }
  expect(w.ink.snapshot().areaA).toBe(0);
  expect(w.ink.snapshot().areaB).toBe(0);
  console.log('T21_PHASE14N_REAL_CPU_PROJECTILE_HITS_PHYSICAL_PLAYER',JSON.stringify({
    sourceId:request.sourceId,playerPhysics:'REAL_PLAYER_CONTROLLER_RAPIER_KCC',
    projectilePhysics:'REAL_PROJECTILE_SYSTEM_60HZ',
    weaponId:DEFAULT_WEAPON_ID,sourceFloor:w.landing.y,
    projectileOrigin:[origin.x,origin.y,origin.z],
    playerTarget:[playerBody.x,playerBody.y,playerBody.z],
    clearOriginalSourceRay:true,hpBefore:oldHp,hpAfter:resources.currentHp,
    confirmedCpuPlayerHits:w.stats.cpuPlayerHits,
    projectileImpacts:w.stats.projectileImpacts,
    originalSourcePaintRequests:paints.length,sourceScoreableArea:0,
    realUserInput:false,realFull4v4Match:false,activationAuthorized:false
  }));
 });
 it('blocks a real 60Hz CPU-format projectile at the ORIGINAL source landing floor without leaking damage through the slab',()=>{
  vi.spyOn(Entity.prototype,'addComponent').mockImplementation(()=>null as never);
  const w=qaWorld();
  for(let i=0;i<75;i++)w.tickPlayer();
  const source=w.landing;
  const from=new Vec3(source.x,source.y+.88,source.z);
  const to=new Vec3(source.x,source.y-.65,source.z);
  const original=w.physics.castStageSegment(from,to,'ink-projectile');
  expect(original?.solidId).toBe(landingSolid.id);
  expect(original!.distance).toBeGreaterThan(0);
  expect(original!.distance).toBeLessThan(from.distance(to));
  const resources=new PlayerResources(w.stats);
  const paints:PaintRequest[]=[];
  const coordinator={enqueue:(r:PaintRequest)=>paints.push(r)};
  const feedback={updateChargeVisual:vi.fn(),shot:vi.fn(),impact:vi.fn(),
    stringerFuse:vi.fn(),stringerBurst:vi.fn(),melee:vi.fn(),beam:vi.fn()};
  const cpu={useF4CommittedMainQuery:vi.fn(),findNearestCombatHit:()=>null,applyAreaDamage:()=>0,
    applyProjectileHit:()=>null};
  const projectile=new ProjectileSystem(
    w.app,w.surfaces,w.physics,coordinator as never,resources,
    new CombatTargetSystem(w.app,w.stats),cpu as never,feedback as never,w.stats
  );
  projectile.queueCpuShot({
    sourceId:'TEST_ONLY_SOURCE_QUERY_B1',team:Team.B,origin:from,
    bodyPosition:new Vec3(source.x,source.y,source.z),
    target:to,weaponId:DEFAULT_WEAPON_ID,charge:0,action:'PROJECTILE'
  });
  for(let i=0;i<60&&w.stats.projectileImpacts===0;i++){
    projectile.fixedUpdate(DT,false,false,w.player.getPosition(),
      new Vec3(0,0,1),Team.A,w.player.getPosition(),false,false);
  }
  expect(w.stats.projectileImpacts).toBeGreaterThanOrEqual(1);
  expect(resources.currentHp).toBe(100);
  expect(w.stats.cpuPlayerHits).toBe(0);
  expect(paints.every(r=>stage.paintSurfaces.some(s=>s.id===r.surfaceId)))
    .toBe(true);
  console.log('T21_PHASE14N_ORIGINAL_FROZEN_PROJECTILE_FLOOR_BLOCK_PASS',JSON.stringify({
    originalBlockingSolidId:original!.solidId,
    sourceRayDistanceMeters:original!.distance,
    projectileSystemImpactCount:w.stats.projectileImpacts,
    humanDamageAllowedInNegativeFixture:false,
    realPlayerHpUnchanged:resources.currentHp,
    originalScoreableAreaMeters2:0,sourceGeometryChanged:false,
    t21ActivationAuthorized:false
  }));
 });

 it('slows HUMAN only on actual ENEMY registered-source foot ink, not on dry floor',()=>{
   vi.spyOn(Entity.prototype,'addComponent').mockImplementation(()=>null as never);
   const rampId='UndertowT21D:right-low-route-ramp-positive-z:paint';
   const travel=(enemy:boolean)=>{
    const w=qaWorld(rampId);
    try{
     for(let i=0;i<90;i++)w.tickPlayer();
     expect(w.stats.playerGrounded).toBe(true);
     if(enemy){
      const surface=w.ink.getSurface(rampId)!;
      w.ink.apply({
       tick:1,source:PaintSource.Debug,team:Team.B,surfaceId:rampId,
       centerU:surface.widthMeters*.5,centerV:surface.heightMeters*.5,
       radiusU:Math.hypot(surface.widthMeters,surface.heightMeters),
       radiusV:Math.hypot(surface.widthMeters,surface.heightMeters),
       angle:0,type:PaintEventType.Debug,strength:1
      });
     }
     w.player.syncAfterPhysics(DT);
     expect(w.player.currentInkRelation).toBe(enemy?'ENEMY':'NEUTRAL');
     const start=w.player.getPosition();
     w.setMove(.55);
     for(let i=0;i<18;i++)w.tickPlayer();
     const end=w.player.getPosition();
     expect(w.player.currentMode).toBe('HUMAN');
     expect(w.stats.playerGrounded).toBe(true);
     expect(w.player.sourceNativeFloorInkWitness().floorContactVerified)
      .toBe(true);
     return Math.hypot(end.x-start.x,end.z-start.z);
    }finally{w.physics.world.free();}
   };
   const dryMeters=travel(false);
   const enemyMeters=travel(true);
   expect(dryMeters).toBeGreaterThan(.1);
   expect(enemyMeters).toBeGreaterThan(0);
   expect(enemyMeters).toBeLessThan(dryMeters*.8);
   expect(stage.solids).toHaveLength(25);
   expect(stage.paintSurfaces).toHaveLength(17);
   expect(stage.navigationLinks).toHaveLength(26);
  });

 it.each(['positive-z','negative-z'])(
  'uses the real registered %s ramp support cell across HUMAN/SQUID resource updates',
  side=>{
   vi.spyOn(Entity.prototype,'addComponent').mockImplementation(()=>null as never);
   const id='UndertowT21D:right-low-route-ramp-'+side;
   const w=qaWorld(id+':paint');
   const surface=w.ink.getSurface(id+':paint')!;
   const resources=new PlayerResources(w.stats);
   const stamp=(u:number,v:number,team:Team.A|Team.B,radius:number)=>w.ink.apply({
    tick:1,source:PaintSource.Debug,team,surfaceId:surface.id,
    centerU:u,centerV:v,radiusU:radius,radiusV:radius,
    angle:0,type:PaintEventType.Debug,strength:1
   });
   for(let i=0;i<90;i++)w.tickPlayer();
   const readContact=()=>{
    const body=w.player.getPosition();
    const hit=w.physics.castCharacterFootSupport(
     body,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,'HUMAN')!;
    expect(hit?.solidId).toBe(id);
    return {
     contact:surface.projectWorldPoint(hit.point),
     raised:surface.projectWorldPoint(new Vec3(body.x,
      body.y-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters+.06,body.z))
    };
   };
   let probe=readContact();
   // Approach an actual cell edge with native KCC movement, rather than
   // depending on a particular settling displacement or rewriting a pose.
   w.setMove(.15);
   for(let i=0;i<60&&
    Math.floor(probe.contact.v/surface.cellSize)===
     Math.floor(probe.raised.v/surface.cellSize);i++){
    w.tickPlayer();probe=readContact();
   }
   w.setMove(0);
   const {contact,raised}=probe;
   const cell=surface.cellSize;
   const x=Math.floor(contact.u/cell),y=Math.floor(contact.v/cell);
   const wrongY=Math.floor(raised.v/cell);
   // The old elevated-foot projection reads the neighboring row on the
   // actual registered ramp. Ink is seeded ONLY in this unit fixture.
   expect(wrongY).not.toBe(y);
   stamp((x+.5)*cell,(wrongY+.5)*cell,Team.B,cell*.45);
   stamp((x+.5)*cell,(y+.5)*cell,Team.A,cell*.45);
   w.player.syncAfterPhysics(DT);
   expect(w.player.sourceNativeFloorInkWitness()).toMatchObject({
    actualKccGrounded:true,actualRapierSolidId:id,
    sampledPaintSurfaceId:surface.id,floorContactVerified:true,inkRelation:'OWN'
   });
   expect(w.stats.playerSampleV).toBeCloseTo(contact.v,5);
   // Reversing ownership must also read ENEMY at contact, not adjacent OWN.
   stamp((x+.5)*cell,(wrongY+.5)*cell,Team.A,cell*.45);
   stamp((x+.5)*cell,(y+.5)*cell,Team.B,cell*.45);
   w.player.syncAfterPhysics(DT);
   expect(w.player.currentInkRelation).toBe('ENEMY');

   // One physical SOURCE fixture: consume, transform, recover, return
   // to HUMAN and consume again. This is not real user/projectile proof.
   stamp(surface.widthMeters*.5,surface.heightMeters*.5,Team.A,
    Math.hypot(surface.widthMeters,surface.heightMeters));
   expect(resources.tryConsumeShotInk(60)).toBe(true);
   const depleted=w.stats.playerInk;
   w.setSquid(true);
   for(let i=0;i<60;i++){
    w.tickPlayer();
    resources.fixedUpdate(DT,w.player.currentMode,w.player.currentInkRelation);
   }
   expect(w.player.currentMode).toBe('SQUID');
   expect(w.player.currentInkRelation).toBe('OWN');
   expect(w.stats.playerInkRecoveryState).toBe('SQUID_OWN');
   expect(w.stats.playerInk).toBeGreaterThan(depleted);
   w.setSquid(false);
   w.tickPlayer();
   resources.fixedUpdate(DT,w.player.currentMode,w.player.currentInkRelation);
   expect(w.player.currentMode).toBe('HUMAN');
   expect(w.player.canShoot).toBe(true);
   const refilled=w.stats.playerInk;
   expect(resources.tryConsumeShotInk()).toBe(true);
   expect(w.stats.playerInk).toBeLessThan(refilled);
   expect(stage.solids).toHaveLength(25);
   expect(stage.paintSurfaces).toHaveLength(17);
   expect(stage.navigationLinks).toHaveLength(26);
   expect(w.ink.snapshot().areaA).toBe(0);
   expect(w.ink.snapshot().areaB).toBe(0);
  });

});
