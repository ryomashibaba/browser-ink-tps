import {BLEND_NORMAL,Color,Entity,StandardMaterial,Vec3} from 'playcanvas';
import type {RapierStagePhysics} from '../physics/RapierStagePhysics';
import {f4ContactShadowProbes,f4ContactShadowSupport,f4ContactShadowCacheValid} from './F4ContactShadowPolicy.mjs';
type Actor={id:string;foot:Vec3;grounded:boolean;radius:number};
type Row={entity:Entity;sample:{foot:Vec3;tick:number}|null;radius:number;valid:boolean};
export class F4ContactShadowArt{
 private readonly root=new Entity('F4:OPTICAL_CONTACT_SHADOWS');
 private readonly material=new StandardMaterial();
 private readonly rows=new Map<string,Row>();
 private lastTick=-1;
 private cursor=0;
 constructor(parent:Entity,private readonly physics:RapierStagePhysics){
  this.material.diffuse=new Color(.025,.035,.045);
  this.material.emissive=new Color(.025,.035,.045);
  this.material.useLighting=false;
  this.material.opacity=.24;this.material.blendType=BLEND_NORMAL;
  this.material.depthWrite=false;this.material.update();
  parent.addChild(this.root);
 }
 hide(){
  this.root.enabled=false;
  for(const row of this.rows.values()){row.entity.enabled=false;row.sample=null;row.valid=false;}
  this.lastTick=-1;
 }
 update(actors:readonly Actor[],tick:number){
  if(!Number.isSafeInteger(tick)||tick<0||actors.length>8){this.hide();return;}
  if(tick<this.lastTick)this.hide();
  this.root.enabled=true;
  // Only two actors may request new physical samples per native tick.
  // Static poses reuse their recent confirmed support; stale samples hide.
  let budget=tick!==this.lastTick?2:0;
  this.lastTick=tick;
  const active=new Set(actors.map(a=>a.id));
  for(const [id,row] of this.rows)if(!active.has(id)){row.entity.enabled=false;row.sample=null;row.valid=false;}
  for(let i=0;i<actors.length;i++){
   const a=actors[(this.cursor+i)%actors.length]!;
   let row=this.rows.get(a.id);
   if(!a.grounded){if(row){row.entity.enabled=false;row.sample=null;row.valid=false;}continue;}
   if(!row){
    const entity=new Entity('F4:CONTACT_SHADOW:'+a.id);
    entity.addComponent('render',{type:'cylinder',material:this.material,castShadows:false,receiveShadows:false});
    entity.enabled=false;this.root.addChild(entity);
    row={entity,sample:null,radius:a.radius,valid:false};this.rows.set(a.id,row);
   }
   const current=row.radius===a.radius&&f4ContactShadowCacheValid(row.sample,a.foot,tick);
   if(!current){
    row.entity.enabled=false;
    if(budget<=0)continue;
    budget--;
    const hits=f4ContactShadowProbes(a.foot,a.radius).map(p=>{
     const h=this.physics.castStageSegment(new Vec3(p.from.x,p.from.y,p.from.z),
      new Vec3(p.to.x,p.to.y,p.to.z),'ink-projectile');
     return h?.normal?{point:h.point,normal:h.normal,solidId:h.solidId}:null;
    });
    const support=f4ContactShadowSupport(a.foot,a.radius,hits);
    row.sample={foot:a.foot.clone(),tick};row.radius=a.radius;row.valid=!!support;
    if(support){
     row.entity.setPosition(support.x,support.y,support.z);
     row.entity.setLocalScale(support.diameter,.004,support.diameter);
    }
   }
   row.entity.enabled=row.valid;
  }
  if(actors.length&&budget<2)this.cursor=(this.cursor+2)%actors.length;
 }
}
