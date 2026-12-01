// Candidate wall tiles are clipped from verified concrete source triangles.
// Their local basis follows the exact vertical plane; no rectangle is invented.
// Actual unmapped Pulse Sprayer stage contact, trial 2026-11-29 frame 642.
// This is a search witness, NEVER a synthetic wall/paint/physics authorization.
export const F4_WALL_CONTACT_WITNESS=Object.freeze({
 point:Object.freeze([-4.664796276249154,1.5252505359645019,19.766006906829716]),
 normal:Object.freeze([0.44018998742103577,0,0.8979047536849976])
});
const f4Dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function f4SourceTriangleContainsWitness(vertices,witness){
 const p=witness?.point,n=witness?.normal;
 if(!p||!n||p.length!==3||n.length!==3)return false;
 for(let i=0;i<vertices.length;i+=9){
  const a=[vertices[i],vertices[i+1],vertices[i+2]],
   ab=[vertices[i+3]-a[0],vertices[i+4]-a[1],vertices[i+5]-a[2]],
   ac=[vertices[i+6]-a[0],vertices[i+7]-a[1],vertices[i+8]-a[2]];
  if(![...a,...ab,...ac].every(Number.isFinite))continue;
  const N=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],mag=Math.hypot(...N);
  if(mag<1e-7)continue;
  for(let k=0;k<3;k++)N[k]/=mag;
  if(Math.abs(f4Dot(N,n))<.999||Math.abs(N[1])>=.35)continue;
  const signed=f4Dot(N,p)-f4Dot(N,a);
  if(Math.abs(signed)>.025)continue;
  const v=p.map((x,k)=>x-a[k]-signed*N[k]);
  const aa=f4Dot(ab,ab),bb=f4Dot(ac,ac),abDot=f4Dot(ab,ac),av=f4Dot(ab,v),bv=f4Dot(ac,v),den=aa*bb-abDot*abDot;
  if(den<=1e-12)continue;
  const u=(bb*av-abDot*bv)/den,t=(aa*bv-abDot*av)/den;
  if(u>=-.0001&&t>=-.0001&&u+t<=1.0001)return true;
 }
 return false;
}
// Select exact verified source triangles from one uniquely identified material.
// Require actual point-in-triangle projection and near-identical normal/plane.
export function traceF4WallWitness(vertices,groups,witness){
 if(vertices.length%9||!witness||!Array.isArray(groups)||!groups.length)return null;
 const p=witness.point,n=witness.normal;
 if(!p||!n||p.length!==3||n.length!==3||![...p,...n].every(Number.isFinite)||
    Math.abs(Math.hypot(...n)-1)>.001||Math.abs(n[1])>=.35)return null;
 let total=0;for(const g of groups){if(!Number.isInteger(g.triangles)||g.triangles<0)return null;total+=g.triangles;}
 if(total*9!==vertices.length)return null;
 const nearby=(i,r)=>[0,1,2].every(k=>p[k]>=Math.min(vertices[i+k],vertices[i+k+3],vertices[i+k+6])-r&&
   p[k]<=Math.max(vertices[i+k],vertices[i+k+3],vertices[i+k+6])+r);
 const plane=(i)=>{
  const a=[vertices[i],vertices[i+1],vertices[i+2]],
   ab=[vertices[i+3]-a[0],vertices[i+4]-a[1],vertices[i+5]-a[2]],
   ac=[vertices[i+6]-a[0],vertices[i+7]-a[1],vertices[i+8]-a[2]];
  const N=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],mag=Math.hypot(...N);
  if(!Number.isFinite(mag)||mag<1e-7)return null;
  for(let k=0;k<3;k++)N[k]/=mag;
  if(Math.abs(f4Dot(N,n))<.999||Math.abs(N[1])>=.35)return null;
  if(f4Dot(N,n)<0)for(let k=0;k<3;k++)N[k]*=-1;
  return {a,ab,ac,N,d:f4Dot(N,a)};
 };
 const matches=[];let start=0;
 for(const g of groups){
  const end=start+g.triangles*9;
  for(let i=start;i<end;i+=9){
   if(!nearby(i,.04))continue;
   const q=plane(i);if(!q)continue;
   const signed=f4Dot(q.N,p)-q.d,dist=Math.abs(signed);
   if(dist>.025)continue;
   const v=p.map((x,k)=>x-q.a[k]-signed*q.N[k]);
   const aa=f4Dot(q.ab,q.ab),bb=f4Dot(q.ac,q.ac),ab=f4Dot(q.ab,q.ac),av=f4Dot(q.ab,v),bv=f4Dot(q.ac,v),den=aa*bb-ab*ab;
   if(den<=1e-12)continue;
   const u=(bb*av-ab*bv)/den,t=(aa*bv-ab*av)/den;
   if(u<-.0001||t<-.0001||u+t>1.0001)continue;
   matches.push({i,start,end,name:g.name,dist,q});
  }
  start=end;
 }
 matches.sort((a,b)=>a.dist-b.dist||a.i-b.i);
 const best=matches[0];if(!best)return null;
 // Ambiguous coincident material is not authorization for extra geometry.
 if(matches.some(m=>m.start!==best.start&&m.dist-best.dist<=.002))return null;
 const chosen=[];
 for(let i=best.start;i<best.end;i+=9){
  if(!nearby(i,6))continue;
  const q=plane(i);if(!q||f4Dot(q.N,best.q.N)<.99999||
    [0,3,6].some(j=>Math.abs(f4Dot(best.q.N,[vertices[i+j],vertices[i+j+1],vertices[i+j+2]])-best.q.d)>.006))continue;
  if(chosen.length>=256*9)return null;
  for(let j=0;j<9;j++)chosen.push(vertices[i+j]);
 }
 if(!chosen.length)return null;
 return {material:best.name,triangle:best.i/9,distance:best.dist,vertices:new Float32Array(chosen)};
}
export function f4WallRowContainsWitness(row,witness){
 const p=witness.point,n=witness.normal;
 if(Math.abs(f4Dot(row.normal,n))<.999||Math.abs(f4Dot(row.normal,p)-row.plane)>.025)return false;
 const u=f4Dot(row.uAxis,p)-row.minU,v=f4Dot(row.vAxis,p)-row.minV;
 const x=Math.floor(u/.125),y=Math.floor(v/.125),w=Math.round(row.width/.125),h=Math.round(row.height/.125);
 return x>=0&&y>=0&&x<w&&y<h&&row.mask[y*w+x]!==0;
}

export function extractF4ConcreteWallTiles(vertices,limit=12,includeLow=false,maxAbsNormalY=.1,witness=null) {
  const tile=6,cell=.125,n=48,bins=new Map(),planes=new Map();
  if(vertices.length%9||!Number.isInteger(limit)||limit<1||limit>64||
     !Number.isFinite(maxAbsNormalY)||maxAbsNormalY<=0||maxAbsNormalY>=.5)
    throw Error('invalid wall input');
  const inside=(x,y,a,b,c)=>{
    const ab=(b.u-a.u)*(y-a.v)-(b.v-a.v)*(x-a.u);
    const bc=(c.u-b.u)*(y-b.v)-(c.v-b.v)*(x-b.u);
    const ca=(a.u-c.u)*(y-c.v)-(a.v-c.v)*(x-c.u);
    return (ab>=-1e-8&&bc>=-1e-8&&ca>=-1e-8)||
      (ab<=1e-8&&bc<=1e-8&&ca<=1e-8);
  };
  const clip=(polygon,axis,bound,greater)=>{
    const out=[];if(!polygon.length)return out;
    const coord=p=>axis===0?p.u:p.v,accept=p=>greater?coord(p)>=bound-1e-9:coord(p)<=bound+1e-9;
    let a=polygon[polygon.length-1],ain=accept(a);
    for(const b of polygon){
      const bin=accept(b);
      if(ain!==bin){
        const av=coord(a),bv=coord(b),t=Math.max(0,Math.min(1,(bound-av)/(bv-av)));
        out.push({u:a.u+(b.u-a.u)*t,v:a.v+(b.v-a.v)*t,
          x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
      }
      if(bin)out.push(b);
      a=b;ain=bin;
    }
    return out;
  };
  const probes=[[.0001,.0001],[cell-.0001,.0001],[.0001,cell-.0001],[cell-.0001,cell-.0001],[cell/2,cell/2]];
  for(let i=0;i<vertices.length;i+=9){
    const a={x:vertices[i],y:vertices[i+1],z:vertices[i+2]},
      b={x:vertices[i+3],y:vertices[i+4],z:vertices[i+5]},
      c={x:vertices[i+6],y:vertices[i+7],z:vertices[i+8]};
    if(![a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z].every(Number.isFinite))throw Error('nonfinite wall geometry');
    const abx=b.x-a.x,aby=b.y-a.y,abz=b.z-a.z,
      acx=c.x-a.x,acy=c.y-a.y,acz=c.z-a.z;
    let nx=aby*acz-abz*acy,ny=abz*acx-abx*acz,nz=abx*acy-aby*acx;
    const mag=Math.hypot(nx,ny,nz);if(mag<1e-7||Math.abs(ny)/mag>=maxAbsNormalY)continue;
    nx/=mag;ny/=mag;nz/=mag;
    if(nx< -1e-8||(Math.abs(nx)<=1e-8&&nz<0)){nx=-nx;ny=-ny;nz=-nz;}
    // Quantized key merges adjacent source triangles on the same real plane.
    const qx=Math.round(nx*1000)/1000,qy=Math.round(ny*1000)/1000,qz=Math.round(nz*1000)/1000;
    const offset=nx*a.x+ny*a.y+nz*a.z,key=[qx,qy,qz,Math.round(offset*1000)/1000].join(':');
    let plane=planes.get(key);
    if(!plane){
      const qmag=Math.hypot(qx,qy,qz),N=[qx/qmag,qy/qmag,qz/qmag];
      const v=[-N[0]*N[1],1-N[1]*N[1],-N[2]*N[1]],vmag=Math.hypot(...v);
      v[0]/=vmag;v[1]/=vmag;v[2]/=vmag;
      // U x V = N, so PaintSurface's registered normal matches the exact wall.
      const u=[v[1]*N[2]-v[2]*N[1],v[2]*N[0]-v[0]*N[2],v[0]*N[1]-v[1]*N[0]];
      const umag=Math.hypot(...u);u[0]/=umag;u[1]/=umag;u[2]/=umag;
      plane={key,normal:N,uAxis:u,vAxis:v,offset};planes.set(key,plane);
    }
    const project=p=>({u:p.x*plane.uAxis[0]+p.y*plane.uAxis[1]+p.z*plane.uAxis[2],
      v:p.x*plane.vAxis[0]+p.y*plane.vAxis[1]+p.z*plane.vAxis[2],x:p.x,y:p.y,z:p.z});
    const tri=[project(a),project(b),project(c)];
    const minU=Math.min(...tri.map(p=>p.u)),maxU=Math.max(...tri.map(p=>p.u));
    const minV=Math.min(...tri.map(p=>p.v)),maxV=Math.max(...tri.map(p=>p.v));
    const ux=Math.floor(minU/tile),uy=Math.ceil(maxU/tile)-1,vx=Math.floor(minV/tile),vy=Math.ceil(maxV/tile)-1;
    if((uy-ux+1)*(vy-vx+1)>256)continue;
    for(let tu=ux;tu<=uy;tu++)for(let tv=vx;tv<=vy;tv++){
      const tileU=tu*tile,tileV=tv*tile,binKey=key+':'+tu+':'+tv;
      let row=bins.get(binKey);
      if(!row){
        if(bins.size>=1024)throw Error('wall candidate cap');
        row={axis:3,plane:plane.offset,planeKey:key,normal:plane.normal,uAxis:plane.uAxis,vAxis:plane.vAxis,
          minU:tileU,minV:tileV,width:tile,height:tile,mask:new Uint8Array(n*n),positions:[],
          tiltedFromVertical:Math.abs(plane.normal[1])>=.1};
        bins.set(binKey,row);
      }
      let polygon=tri;
      polygon=clip(polygon,0,tileU,true);polygon=clip(polygon,0,tileU+tile,false);
      polygon=clip(polygon,1,tileV,true);polygon=clip(polygon,1,tileV+tile,false);
      for(let p=1;p+1<polygon.length;p++){
        const p0=polygon[0],p1=polygon[p],p2=polygon[p+1];
        row.positions.push(p0.x,p0.y,p0.z,p1.x,p1.y,p1.z,p2.x,p2.y,p2.z);
      }
      const x0=Math.max(0,Math.floor((minU-tileU)/cell)),x1=Math.min(n-1,Math.floor((maxU-tileU)/cell));
      const y0=Math.max(0,Math.floor((minV-tileV)/cell)),y1=Math.min(n-1,Math.floor((maxV-tileV)/cell));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const k=y*n+x;if(row.mask[k]===31)continue;
        const U=tileU+x*cell,V=tileV+y*cell;let bit=1;
        for(const [du,dv] of probes){if(inside(U+du,V+dv,tri[0],tri[1],tri[2]))row.mask[k]|=bit;bit<<=1;}
      }
    }
  }
  const rows=[];
  const witnessOnSource=!!witness&&f4SourceTriangleContainsWitness(vertices,witness);
  for(const row of bins.values()){
    // A real point contact can land inside a source-triangle sliver that
    // misses all five ordinary cell probes. Admit only its exact source cell;
    // prepareF4ProvisionalWalls still requires Rapier backing for that cell.
    if(witnessOnSource&&Math.abs(f4Dot(row.normal,witness.normal))>=.999&&
       Math.abs(f4Dot(row.normal,witness.point)-row.plane)<=.025){
      const u=f4Dot(row.uAxis,witness.point)-row.minU,
        v=f4Dot(row.vAxis,witness.point)-row.minV,
        x=Math.floor(u/cell),y=Math.floor(v/cell);
      if(x>=0&&y>=0&&x<n&&y<n&&row.positions.length>0)row.mask[y*n+x]=31;
    }
    let cells=0,maxColumn=0,lowest=Infinity;
    for(let x=0;x<n;x++){let column=0;for(let y=0;y<n;y++){
      const k=y*n+x;row.mask[k]=row.mask[k]===31?1:0;
      if(row.mask[k]){cells++;column++;lowest=Math.min(lowest,row.minV+y*cell);}else column=0;
      maxColumn=Math.max(maxColumn,column);
    }}
    const legacyCandidate=cells>=64&&maxColumn>=8;
    if(!legacyCandidate&&(!includeLow||cells===0))continue;
    rows.push(includeLow?{...row,cells,lowest,legacyCandidate}:{...row,cells,lowest});
  }
  rows.sort((a,b)=>Number(a.tiltedFromVertical)-Number(b.tiltedFromVertical)||
    (includeLow?Number(b.legacyCandidate)-Number(a.legacyCandidate):0)||
    b.cells-a.cells||a.lowest-b.lowest||a.planeKey.localeCompare(b.planeKey)||a.minU-b.minU||a.minV-b.minV);
  if(includeLow){
    const vertical=rows.filter(row=>!row.tiltedFromVertical),
      tilted=rows.filter(row=>row.tiltedFromVertical),
      tiltedQuota=Math.ceil(limit/4),
      selected=[...vertical.slice(0,limit-tiltedQuota),...tilted.slice(0,tiltedQuota)];
    if(selected.length<limit)selected.push(...vertical.slice(limit-tiltedQuota));
    if(selected.length<limit)selected.push(...tilted.slice(tiltedQuota));
    // Promote only a real, fully masked witness cell, not arbitrary nearby rows.
    const witnessed=witness?rows.filter(row=>f4WallRowContainsWitness(row,witness)):[];
    return [...new Set([...witnessed,...selected])].slice(0,limit);
  }
  return rows.slice(0,limit);
}
