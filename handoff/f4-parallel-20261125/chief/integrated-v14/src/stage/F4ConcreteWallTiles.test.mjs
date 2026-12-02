import {describe,expect,it} from 'vitest';
import {extractF4ConcreteWallTiles} from './F4ConcreteWallTiles.mjs';
import {f4SharedWallSeam} from './F4WallContinuity.mjs';
import {prepareF4ProvisionalWalls} from './F4ProvisionalWalls';

const inv=Math.SQRT1_2;
function wallVertices(width){
 const n=[inv,0,inv],u=[inv,0,-inv],d=4.25;
 const point=(s,y)=>[n[0]*d+u[0]*s,y,n[2]*d+u[2]*s];
 const a=point(0,0),b=point(width,0),c=point(width,2),e=point(0,2);
 return new Float32Array([...a,...b,...c,...a,...c,...e]);
}
function tiltedWallVertices(){
 const normal=[.423,-.277,.863],length=Math.hypot(...normal),N=normal.map(v=>v/length);
 const V=[-N[0]*N[1],1-N[1]*N[1],-N[2]*N[1]],vl=Math.hypot(...V);
 for(let i=0;i<3;i++)V[i]/=vl;
 const U=[V[1]*N[2]-V[2]*N[1],V[2]*N[0]-V[0]*N[2],V[0]*N[1]-V[1]*N[0]];
 const point=(u,v)=>N.map((x,i)=>x*4+U[i]*u+V[i]*v);
 const a=point(0,0),b=point(2,0),c=point(2,2),d=point(0,2);
 return new Float32Array([...a,...b,...c,...a,...c,...d]);
}

describe('F4 concrete wall tiles',()=>{
 it('runs the live wall preparation with a legal extraction budget and still requires Rapier backing',()=>{
  const app={graphicsDevice:{maxTextureSize:4096}};
  const physics={hasF4WholeResearchTrimesh:true,castStageSegment:()=>null,
   castCharacterFootSupport:()=>null,hasF4PaintBacking:()=>false};
  let probe;
  const result=prepareF4ProvisionalWalls(app,physics,wallVertices(2),false,undefined,p=>{probe=p;});
  expect(result).toBeNull();
  expect(probe.axisWallCandidates).toBeGreaterThan(0);
  expect(probe.registeredSurfaces).toBe(0);
 });

 it('extracts an exact oblique vertical source wall with its own plane basis',()=>{
  const rows=extractF4ConcreteWallTiles(wallVertices(2),64);
  expect(rows).toHaveLength(1);
  const row=rows[0];
  expect(row.axis).toBe(3);
  expect(row.cells).toBeGreaterThanOrEqual(64);
  expect(row.normal[0]).toBeCloseTo(inv,3);
  expect(row.normal[2]).toBeCloseTo(inv,3);
  expect(row.positions).toHaveLength(18);
  for(let i=0;i<row.positions.length;i+=3){
   expect(row.normal[0]*row.positions[i]+row.normal[1]*row.positions[i+1]+
    row.normal[2]*row.positions[i+2]).toBeCloseTo(row.plane,2);
  }
 });

 it('clips a continuous diagonal wall at tile seams and preserves adjacency',()=>{
  const rows=extractF4ConcreteWallTiles(wallVertices(8),64);
  expect(rows).toHaveLength(2);
  const left=rows.find(row=>row.minU===0),right=rows.find(row=>row.minU===6);
  expect(left.positions.length).toBeGreaterThanOrEqual(18);
  expect(left.positions.length%9).toBe(0);
  expect(right.positions.length).toBeGreaterThan(0);
  expect(f4SharedWallSeam(left,right)).toBe(true);
  for(let i=0;i<right.positions.length;i+=3){
   const u=right.positions[i]*right.uAxis[0]+right.positions[i+1]*right.uAxis[1]+
    right.positions[i+2]*right.uAxis[2];
   expect(u).toBeGreaterThanOrEqual(right.minU-.002);
   expect(u).toBeLessThanOrEqual(right.minU+right.width+.002);
  }
 });

 it('admits exact low side faces on opt-in without displacing tall walls',()=>{
  const low=new Float32Array([0,0,2,2,0,2,2,.5,2,0,0,2,2,.5,2,0,.5,2]);
  expect(extractF4ConcreteWallTiles(low,64)).toEqual([]);
  const rows=extractF4ConcreteWallTiles(low,64,true);
  expect(rows.length).toBe(1);
  expect(rows[0].legacyCandidate).toBe(false);
  expect(rows[0].cells).toBe(64);
  expect(extractF4ConcreteWallTiles(new Float32Array([...wallVertices(2),...low]),1,true)[0].legacyCandidate).toBe(true);
  const thin=new Float32Array([0,0,2,2,0,2,2,.06,2,0,0,2,2,.06,2,0,.06,2]);
  expect(extractF4ConcreteWallTiles(thin,64,true)).toEqual([]);
 });
 it('admits source-backed tilted wall faces only with the explicit slope budget',()=>{
  const vertices=tiltedWallVertices();
  expect(extractF4ConcreteWallTiles(vertices,64,true)).toEqual([]);
  const [row]=extractF4ConcreteWallTiles(vertices,64,true,.35);
  expect(row?.tiltedFromVertical).toBe(true);
  expect(row?.cells).toBeGreaterThanOrEqual(64);
  expect(Math.abs(row?.normal[1]??0)).toBeGreaterThan(.25);
  expect(Math.abs(row?.normal[1]??0)).toBeLessThan(.35);
 });
 it('keeps the exact witnessed source cell when a real triangle sliver misses cell probes',()=>{
  const witness={point:[-4.664796276249154,1.5252505359645019,19.766006906829716],
   normal:[.44018998742103577,0,.8979047536849976]};
  const u=[witness.normal[2],0,-witness.normal[0]],v=[0,1,0],p=witness.point;
  const point=(a,b)=>p.map((x,i)=>x+u[i]*a+v[i]*b);
  const a=point(-.009,-.009),b=point(.009,-.009),c=point(0,.009);
  const rows=extractF4ConcreteWallTiles(new Float32Array([...a,...b,...c]),64,true,.35,witness);
  expect(rows).toHaveLength(1);
  expect(rows[0].cells).toBe(1);
  expect(rows[0].mask.reduce((sum,cell)=>sum+cell,0)).toBe(1);
 });
 it('reserves bounded candidate slots for tilted faces behind many vertical planes',()=>{
  const walls=[];
  for(let i=0;i<64;i++){
   const n=[inv,0,inv],u=[inv,0,-inv],d=4.25+i*3;
   const point=(s,y)=>[n[0]*d+u[0]*s,y,n[2]*d+u[2]*s];
   const a=point(0,0),b=point(2,0),c=point(2,2),e=point(0,2);
   walls.push(...a,...b,...c,...a,...c,...e);
  }
  const rows=extractF4ConcreteWallTiles(new Float32Array([...walls,...tiltedWallVertices()]),64,true,.35);
  expect(rows).toHaveLength(64);
  expect(rows.some(row=>row.tiltedFromVertical)).toBe(true);
 });
 it('rejects degenerate and horizontal triangles',()=>{
  expect(extractF4ConcreteWallTiles(new Float32Array([
   0,0,0,1,0,0,2,0,0,
   0,0,0,1,0,0,0,0,1
  ]),64)).toEqual([]);
 });
});
