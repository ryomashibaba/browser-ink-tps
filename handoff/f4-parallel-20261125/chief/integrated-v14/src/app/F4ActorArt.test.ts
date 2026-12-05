import {describe,it,expect} from 'vitest';
import {createF4ActorArt} from './F4ActorArt.mjs';
import type {Entity,StandardMaterial} from 'playcanvas';
import type {WeaponId} from '../weapons/WeaponCatalog';
class MockNode{
 children:MockNode[]=[];parent?:MockNode;enabled=true;pos:number[]=[];scale:number[]=[];rot:number[]=[];writes=0;
 constructor(public name:string){}
 addChild(e:MockNode){this.children.push(e);e.parent=this;}
 addComponent(type:string){if(type!=='render')throw Error('not render-only');}
 setLocalPosition(...v:number[]){this.pos=v;this.writes++;}
 setLocalScale(...v:number[]){this.scale=v;this.writes++;}
 setLocalEulerAngles(...v:number[]){this.rot=v;this.writes++;}
 destroy(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
}
const ids:WeaponId[]=['pulse-sprayer','needle-smg','twin-comets','rail-charger','arc-blaster','metro-roller','dash-brush','wave-slosher','rotor-splatling','canopy-guard','chord-stringer','ink-saber'];
function setup(){
 const host=new MockNode('host');
 const colors=Object.fromEntries(['SUIT','TEAM','VISOR','DARK','GEAR'].map(k=>[k,{}])) as Record<'SUIT'|'TEAM'|'VISOR'|'DARK'|'GEAR',StandardMaterial>;
 const art=createF4ActorArt(host as unknown as Entity,colors,n=>new MockNode(n) as unknown as Entity,true);
 const root=art.root as unknown as MockNode;
 const node=(name:string)=>root.children.find(e=>e.name==='F4:Art:'+name)!;
 return {host,art,root,node};
}
describe('F4 render-only grip and equipment silhouette',()=>{
 it('keeps both sleeves connected to the hands for all 12 weapons and recoil states',()=>{
  const {art,root,node}=setup();
  expect(root.children).toHaveLength(21);
  for(const id of ids){
   expect(art.setWeapon(id)).toBe(true);
   for(const kick of [0,.5,1,NaN]){
    art.setRecoil(kick);art.setStride(24);
    for(const side of ['left','right']){
     const arm=node(side+'-arm'),hand=node(side+'-hand');
     expect([...arm.pos,...arm.scale,...arm.rot,...hand.pos].every(Number.isFinite)).toBe(true);
     expect(arm.scale[1]).toBeLessThan(1.35);
     const shoulder=[side==='left'?-.32:.32,.18,-.015];
     expect(Math.hypot(...arm.pos.map((x,i)=>2*x-shoulder[i]!-hand.pos[i]!))).toBeLessThan(1e-9);
     const a=arm.rot[0]!*Math.PI/180,z=arm.rot[2]!*Math.PI/180;
     const direction=[-Math.sin(z)*Math.cos(a),Math.cos(z)*Math.cos(a),Math.sin(a)];
     const delta=shoulder.map((x,i)=>x-hand.pos[i]!),length=Math.hypot(...delta);
     expect(Math.hypot(...direction.map((x,i)=>x-delta[i]!/length))).toBeLessThan(1e-9);
    }
   }
   expect(root.children.filter(e=>e.name.startsWith('F4:Weapon:'))).toHaveLength(1);
  }
 });
 it('tracks recoil and preserves the true ink gauge without redundant sleeve writes',()=>{
  const {art,node,host}=setup();art.setWeapon('pulse-sprayer');
  art.setRecoil(0);const old=[...node('right-hand').pos];art.setRecoil(1);
  expect(node('right-hand').pos).not.toEqual(old);
  const writes=node('right-arm').writes;art.setStride(12);art.setRecoil(1);
  expect(node('right-arm').writes).toBe(writes);
  art.setInk(50,100);expect(node('rear-stripe').scale[1]).toBeCloseTo(.21);
  art.setInk(0,100);expect(node('rear-stripe').enabled).toBe(false);
  art.destroy();expect(host.children).toHaveLength(0);
 });
});
