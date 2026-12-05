import {describe,it,expect} from 'vitest';
import {dropletShape,dropletVariation,impactSpray,pose,particleBudget,chooseSlot} from './F4FeedbackMotion.mjs';
describe('F4 liquid droplet presentation',()=>{
 it('aligns the major axis with the actual ballistic tangent',()=>{
  for(const [vx,vy,vz,t] of [[1,2,3,0],[1,2,-3,.2],[-2,1,1,.3],[0,2,0,.6]] as const){
   const [stretch,rx,rz]=dropletShape(vx,vy,vz,t);
   expect(stretch).toBeGreaterThanOrEqual(1);expect(stretch).toBeLessThanOrEqual(2.2);
   const a=rx*Math.PI/180,b=rz*Math.PI/180,y=vy-6.4*t,len=Math.hypot(vx,y,vz);
   expect(-Math.sin(b)*Math.cos(a)).toBeCloseTo(vx/len,9);
   expect(Math.cos(b)*Math.cos(a)).toBeCloseTo(y/len,9);
   expect(Math.sin(a)).toBeCloseTo(vz/len,9);
  }
  expect(dropletShape(0,0,0,0)).toEqual([1,0,0]);expect(dropletShape(NaN,0,0,0)).toEqual([1,0,0]);
 });
 it('uses bounded deterministic sizes and class-specific impacts',()=>{
  for(let i=0;i<10;i++){const [s,v]=dropletVariation(i);expect(s).toBeGreaterThan(.7);expect(s).toBeLessThan(1.3);expect(v).toBeGreaterThan(.7);expect(v).toBeLessThan(1.3);}
  for(const k of ['SHOOTER','DUALIES','CHARGER','BLASTER','ROLLER','BRUSH','SLOSHER','SPLATLING','BRELLA','STRINGER','SPLATANA']){
   const [n,s,v,u,t]=impactSpray(k);expect(n).toBeLessThanOrEqual(5);expect([s,v,u,t].every(x=>Number.isFinite(x)&&x>0)).toBe(true);
  }
  expect(impactSpray('BLASTER')[0]).toBeGreaterThan(impactSpray('SPLATLING')[0]);
  expect(particleBudget(5,1800)).toBe(0);expect(chooseSlot(Array.from({length:10},()=>({ttl:0})),0)).toBe(-1);
  expect(pose(1,2,3,1,1,1,.2,.2,.1)[3]).toBe(0);
 });
});
