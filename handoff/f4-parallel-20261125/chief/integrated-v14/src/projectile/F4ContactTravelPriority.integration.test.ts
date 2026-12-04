import RAPIER from '@dimforge/rapier3d-compat';
import {Vec3} from 'playcanvas';
import {beforeAll,expect,it,vi} from 'vitest';
import {CpuAgentSystem} from '../ai/CpuAgentSystem';
import {PlayerResources} from '../combat/PlayerResources';
import {PerformanceStats} from '../core/PerformanceStats';
import {Team} from '../ink/types';
import {weaponProfile} from '../weapons/WeaponCatalog';
import {contactMotion,type ContactMotion} from './F4ContactWeapon';
import {ProjectileSystem} from './ProjectileSystem';

beforeAll(async()=>{await RAPIER.init();});

it.each(['open','side-covered','both-covered','cpu-versus-human'] as const)(
 'a paid Brush travel resolves the first physical contact across its width (%s)',scenario=>{
  const world=new RAPIER.World({x:0,y:0,z:0});
  try{
   world.createCollider(RAPIER.ColliderDesc.cuboid(2,.10,2).setTranslation(0,-.10,0));
   if(scenario==='side-covered'||scenario==='both-covered')world.createCollider(
    RAPIER.ColliderDesc.cuboid(.07,.08,.015).setTranslation(.22,.32,.14));
   if(scenario==='both-covered')world.createCollider(
    RAPIER.ColliderDesc.cuboid(.55,.08,.015).setTranslation(0,.32,.12));
   world.step();
   const castStageSegment=(from:Vec3,to:Vec3)=>{
    const d=new Vec3().sub2(to,from),length=d.length();
    if(!length)return null;
    const hit=world.castRayAndGetNormal(new RAPIER.Ray(from,d.normalize()),length,true);
    return hit&&{distance:hit.timeOfImpact,point:from.clone().add(d.mulScalar(hit.timeOfImpact)),
      normal:new Vec3(hit.normal.x,hit.normal.y,hit.normal.z),solidId:'fixture'};
   };
   const cpuTravel=scenario==='cpu-versus-human';
   const team=cpuTravel?Team.B:Team.A,actor=cpuTravel?'B3':'human';
   const makeBot=(id:string,x:number,z:number,team:Team.A|Team.B)=>({id,team,
    position:new Vec3(x,0,z),mobilityState:'GROUND',lifeState:'ACTIVE',hp:100,weaponGuarding:false});
   const middle=makeBot(cpuTravel?'A1':'B1',0,.78,cpuTravel?Team.A:Team.B),side=makeBot('B2',.42,.52,Team.B);
   const stats=new PerformanceStats();
   const cpu=Object.assign(Object.create(CpuAgentSystem.prototype),{
    bots:[middle,side],stats,phase14qF2RecoverableSteps:true,f4WholeNavigation:true,
    f4ZipRecovery:new Map(),f3dSourceGoals:{isLiveRejoinedSourceCpu:()=>true}
   }) as CpuAgentSystem;
   const resources=new PlayerResources(stats);
   const feedback={confirmedHumanCpuDamage:vi.fn(),confirmedNativeHumanDamage:vi.fn()};
   const projectiles=Object.assign(Object.create(ProjectileSystem.prototype),{
     physics:{castStageSegment,f4PaintAtStageHit:()=>null},surfaces:[],cpuAgents:cpu,feedback,stats,
     b367NativeFrame:40,f4PhysicalHitCueOn:true,f4ConfirmedDamageCues:0,resources,
     currentHumanTeam:Team.A,currentHumanDamageable:true,
     currentHumanPosition:new Vec3(.42,.68,.52),nativeSourceHumanPhysicalMode:()=> 'HUMAN'
   }) as {executeContactTravel(profile:ReturnType<typeof weaponProfile>,motion:ContactMotion,
      team:Team.A|Team.B,actor:string,pay:(cost:number,recovery:number)=>boolean):boolean};
   const motion=contactMotion({from:new Vec3(),to:new Vec3(0,0,.10)})!;
   const profile=weaponProfile('dash-brush',true);
   const free=vi.fn(()=>false),pay=vi.fn(()=>true);
   expect(projectiles.executeContactTravel(profile,motion,team,actor,free)).toBe(false);
   expect([middle.hp,side.hp]).toEqual([100,100]);
   expect(projectiles.executeContactTravel(profile,motion,team,actor,pay)).toBe(true);
   expect(pay).toHaveBeenCalledTimes(1);
   expect([middle.hp,side.hp]).toEqual(scenario==='open'?[100,81]:scenario==='side-covered'?[81,100]:[100,100]);
   expect(feedback.confirmedHumanCpuDamage).toHaveBeenCalledTimes(scenario==='open'||scenario==='side-covered'?1:0);
   expect(resources.currentHp).toBe(cpuTravel?81:100);
   expect(feedback.confirmedNativeHumanDamage).toHaveBeenCalledTimes(cpuTravel?1:0);
   // The actual contact cooldown still limits a second paid travel step.
   projectiles.executeContactTravel(profile,motion,team,actor,pay);
   expect([middle.hp,side.hp]).toEqual(scenario==='open'?[100,81]:scenario==='side-covered'?[81,100]:[100,100]);
  }finally{world.free();}
 });
