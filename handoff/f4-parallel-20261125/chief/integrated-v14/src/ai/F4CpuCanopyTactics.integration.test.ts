import {beforeAll,expect,it,vi} from 'vitest';
import {Entity,Vec3} from 'playcanvas';
import RAPIER from '@dimforge/rapier3d-compat';
import {CpuAgentSystem} from './CpuAgentSystem';
import {Team} from '../ink/types';
import {F4CanopySystem,CANOPY_OPEN_DELAY} from '../projectile/F4Canopy';
import {ProjectileSystem} from '../projectile/ProjectileSystem';

beforeAll(async()=>{await RAPIER.init();});

it('takes a clear native shooter lane instead of paying into enemy canopy, retaining shield pressure if no lane remains',()=>{
 const world=new RAPIER.World({x:0,y:0,z:0});
 const add=vi.spyOn(Entity.prototype,'addComponent').mockImplementation(()=>null as never);
 const root=new Entity('f4-cpu-shield-lane');
 const canopies=new F4CanopySystem({root} as never,{castStageInkBox:()=>null} as never,()=>null as never);
 try {
  const canopy=canopies.equip('guard',Team.B);
  canopies.noteShot(canopy,0);
  canopies.step(canopy,CANOPY_OPEN_DELAY,new Vec3(3,.68,0),new Vec3(-1,0,0),true,()=>true);
  expect(canopy.phase).toBe('OPEN');
  const actor=(id:string,team:Team.A|Team.B,x:number,z:number)=>({id,team,lifeState:'ACTIVE',hp:100,weaponId:'pulse-sprayer',position:new Vec3(x,0,z)});
  const shooter=actor('shooter',Team.A,0,0),guard=actor('guard',Team.B,3,0),alt=actor('alt',Team.B,-7,0);
  const projectile=Object.assign(Object.create(ProjectileSystem.prototype),{canopies}) as ProjectileSystem;
  const cpu=Object.assign(Object.create(CpuAgentSystem.prototype),{
   bots:[shooter,guard,alt],f4WholeNavigation:true,f4PlayableTactics:true,b181NativeFrame:50,
   b181CachedCombat:new Map(),b181ActualStageRays:0,b181ActualSourceOcclusions:0,b181VisibleSelections:0,
   b182ReusedLiveNativeSight:0,b182RecheckedStaleNativeSight:0,
   b212AimAtMovingNativeActor:(_bot:unknown,id:string)=>id,
   f4ResearchCombatStageRay:(a:Vec3,b:Vec3)=>{
    const direction=new Vec3(b.x-a.x,b.y-a.y,b.z-a.z),distance=direction.length();
    return world.castRay(new RAPIER.Ray(a,direction.normalize()),distance,true)!==null;
   }
  }) as Pick<CpuAgentSystem,'setF4CanopyTacticalRay'> & {b181NativeFrame:number;chooseCombatTarget(actor:unknown,team:Team.B,pos:Vec3,active:boolean,dt:number,onlyMain:boolean):string|null};
  cpu.setF4CanopyTacticalRay?.((a,b,team)=>!!projectile.findF4CanopyHit(new Vec3(a.x,a.y,a.z),new Vec3(b.x,b.y,b.z),team));
  const target=()=>{cpu.b181NativeFrame++;return cpu.chooseCombatTarget(shooter,Team.B,new Vec3(),false,1/60,true)};
  world.step();
  expect(target()).toBe('alt');
  const wall=world.createCollider(RAPIER.ColliderDesc.cuboid(.02,2,1).setTranslation(-2,0,0));
  world.step();
  expect(target()).toBe('guard');
  const hp=canopy.hp;
  canopies.hit(canopy,hp,CANOPY_OPEN_DELAY+4);
  world.removeCollider(wall,true);world.step();
  expect(target()).toBe('guard');
  expect(shooter.hp).toBe(100);expect(guard.hp).toBe(100);expect(alt.hp).toBe(100);
 }finally{canopies.reset();root.destroy();world.free();add.mockRestore();}
});
