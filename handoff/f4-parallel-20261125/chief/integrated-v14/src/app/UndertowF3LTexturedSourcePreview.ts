/**
 * F3L source UV/albedo mode. Strictly opt-in nonproduction: all source
 * triangles are exactly the original registered static OBJ; the texture
 * information conveys only appearance, not collision or paint authority.
 */
import {ADDRESS_REPEAT,BLEND_NONE,BLEND_NORMAL,CULLFACE_NONE,Color,Entity,
 FILTER_LINEAR,FILTER_LINEAR_MIPMAP_LINEAR,Mesh,MeshInstance,
 StandardMaterial,Texture,SHADERLANGUAGE_GLSL,Vec3,type AppBase} from 'playcanvas';
import {T21_F3G_SOURCE_SHA256} from './UndertowF3GWholeSourcePreview';
import {stageSolidCollisionEnabled,stageSolidNavigationEnabled,
 type StageDefinition,type StageVector3} from '../stage/StageDefinition';
import {stageSolidTriangleWorldVertices} from '../stage/StageTriangleMesh';
import {undertowTemple01ModelXZToProjectXZ}
 from '../stage/undertow/UndertowSpillwayModelXZGeometry';
import {UNDERTOW_TEMPLE01_REMODEL_GEOMETRY_AUDIT as audit}
 from '../stage/undertow/UndertowSpillwayRemodelGeometryAudit';
import {f4StageMaterialLook,f4FloorAnisotropy} from './F4StageMaterialLook.mjs';
import {traceF4WallWitness,extractF4ConcreteWallTiles,f4WallRowContainsWitness,
 F4_WALL_CONTACT_WITNESS} from '../stage/F4ConcreteWallTiles.mjs';
import {B256_APERTURE_FOCUS,b256OpticalMaterialEligible}
 from './B256SourceOpticalAperture';
import {traceB257SourceOpticalRays,type B257OpticalMesh}
 from './B257OriginalSourceDepthAudit';
const MTL_BLOB='93b6d30ecac396e960058d6c71db80aadca10fef';
const UPSTREAM_COMMIT='0611f51b35c9736ee986fb2218461e2585b7875e';
const KINDS=['FLOOR','SLOPE','METAL','GLASS','SUPPORT','STRUCTURE','DETAIL'] as const;
type Kind=typeof KINDS[number];
/** Display-only masks. CUTAWAY reveals previously drawn certified Rapier
 * stage meshes behind original static optical imagery: it does not
 * designate ANY original OBJ triangle walkable, paintable or scoreable. */
export const F3L_STAGE_READABILITY_MODES=['ORIGINAL_UV','SOURCE_CUTAWAY','INK_SAFE_REVIEW'] as const;
export type F3lStageReadabilityMode=typeof F3L_STAGE_READABILITY_MODES[number];
export function b253VerifiedInkVisualOptIn(
 search:URLSearchParams,originalTriangles:number,verifiedTextures:number
){
 return search.get('t21Play')==='preview'&&
  search.get('t21FullSource')==='review'&&
  search.get('t21B253')==='liveInk'&&
  search.get('t21QaInput')!=='deterministic'&&
  originalTriangles===57578&&Number.isSafeInteger(verifiedTextures)&&
  verifiedTextures>=8&&verifiedTextures<=20;
}
/** Strict old-source optical markings: excluded from the original eight-gap
 * connectivity proof. This is NOT evidence of 7.2.0 Turf collision status.
 * Only the individually hash-verified F3L source material name is checked.
 */
export function f3lIsUnverifiedFloorMarking(materialName:string):boolean{
 return /^Fld_Temple01_Floor(?:Line|Fence)[A-Za-z0-9_.-]*$/.test(materialName);
}
/** BridgeMetal is a pinned ORIGINAL static texture group, not an
 * authorized original collision bridge. As with FloorFence, the name
 * and UV texture cannot prove a traversable floor in actual SOURCE. */
export function f3lIsUnverifiedBridgeOverlay(materialName:string):boolean{
 return /^Fld_Temple01_BridgeMetal[A-Za-z0-9_.-]*$/.test(materialName);
}
/** The pinned ORIGINAL StageSide00 albedo group is optical scenery,
 * not a registered T21D collision or an authorized side ledge.
 * It may look like a broad continuous walkable shelf in PLAYER.
 * Never use this material name as proof of original Turf collision. */
export function f3lIsUnverifiedStageSideOverlay(materialName:string):boolean{
 return /^Fld_Temple01_StageSide[0-9]{2}$/.test(materialName);
}
/** A visible false bridge is more misleading than a faint one in live
 * PLAYER. Suppress ONLY exact unverified original optical overlay groups,
 * never verified collision-backed ramp renderers or full source REVIEW.
 * This is render-only: no KCC, source geometry or paint authority changes. */
export function f3lNativePlayerShouldRenderSourceMaterial(
 registeredFloorPriority:boolean,sourceMaterialName:string
):boolean{
 return !registeredFloorPriority||!(
  f3lIsUnverifiedFloorMarking(sourceMaterialName)||
  f3lIsUnverifiedBridgeOverlay(sourceMaterialName));
}
export function f3lSourceReadabilityStyle(kind:Kind,mode:F3lStageReadabilityMode,
 registeredFloorPriority=false,sourceMaterialName='',f4Exact=false,f4Supported=false){
 // Only explicitly measured legacy optical support can select this style.
 if(registeredFloorPriority&&f4Supported)
  return {opacity:.72,depthWrite:false,opaque:false};
 if(registeredFloorPriority&&f4Exact)
  return {opacity:1,depthWrite:true,opaque:true};
 // Real SOURCE PLAYER: those original FloorLine/FloorFence overlays used to
 // appear opaque as a false bridge. Keep real 25 Rapier solids fully visible.
 // Preview-only UV mode, wall/support materials and KCC are not modified.
 if(registeredFloorPriority&&
    (f3lIsUnverifiedFloorMarking(sourceMaterialName)||
     f3lIsUnverifiedBridgeOverlay(sourceMaterialName)))
  return {opacity:.08,depthWrite:false,opaque:false};
 // B491: preserve real original architecture, but make the *exact*
 // source-only StageSide albedo group read as a backdrop rather than a
 // second walkable wall/bridge above the 25 registered Rapier solids.
 // Explicit F3L review and F8 QA retain their full original optics.
 if(registeredFloorPriority&&f3lIsUnverifiedStageSideOverlay(sourceMaterialName))
  return {opacity:.22,depthWrite:false,opaque:false};
 if(registeredFloorPriority&&(kind==='FLOOR'||kind==='SLOPE'))
  return {opacity:.14,depthWrite:false,opaque:false};
 if(mode==='ORIGINAL_UV'){
  const glass=kind==='GLASS';
  return {opacity:glass?.24:1,depthWrite:!glass,opaque:!glass};
 }
 if(mode==='INK_SAFE_REVIEW'){
  // B253: the visually original static UV plane is NOT a registered
  // paintable/physical floor. Keep it behind actual live ink and KCC.
  const alpha:Record<Kind,number>={
   FLOOR:.12,SLOPE:.20,METAL:.43,GLASS:.09,
   SUPPORT:.86,STRUCTURE:.82,DETAIL:.72
  };
  return {opacity:alpha[kind],depthWrite:false,opaque:false};
 }
 const opacity:Record<Kind,number>={
  FLOOR:.18,SLOPE:.22,METAL:.37,GLASS:.08,
  SUPPORT:.40,STRUCTURE:.36,DETAIL:.24
 };
 return {opacity:opacity[kind],depthWrite:false,opaque:false};
}
function applyF3lReadability(material:StandardMaterial,kind:Kind,
 mode:F3lStageReadabilityMode,registeredFloorPriority=false,
 sourceMaterialName=''){
 const style=f3lSourceReadabilityStyle(
  kind,mode,registeredFloorPriority,sourceMaterialName);
 material.opacity=style.opacity;
 material.blendType=style.opaque?BLEND_NONE:BLEND_NORMAL;
 material.depthWrite=style.depthWrite;
 material.update();
}
export type F3lManifest={
 schema:'T21_F3L_PINNED_ORIGINAL_UV_TEXTURE_REVIEW_V1';
 sourceSHA256:string;sourceMtlBlobSha:string;sourceRepositoryCommit:string;
 verifiedAgainstPinnedSource:true;originalVertexUVOnly:true;
 sourceGeometryRegisteredOnlyToOriginalObj:true;
 stagePlayableAuthority:'NONE';productionAuthorization:false;
 actorMatricesRecovered:false;physicsSolidsAdded:0;
 navigationLinksAdded:0;scoreableSurfacesAdded:0;
 totalTriangles:number;triangleCountWithoutSourceUV:number;
 missingUVVertices:number;groupsRequiringFlatFallback:number;
 textureFiles:readonly string[];
 textures:readonly {file:string;bytes:number;sha256:string}[];
 materials:readonly {name:string;kind:Kind;triangles:number;
  file:string;bytes:number;sha256:string;texture:string|null}[];
};
export function auditF3lManifest(m:F3lManifest){
 if(m.schema!=='T21_F3L_PINNED_ORIGINAL_UV_TEXTURE_REVIEW_V1'||
  m.sourceSHA256!==T21_F3G_SOURCE_SHA256||m.sourceMtlBlobSha!==MTL_BLOB||
  m.sourceRepositoryCommit!==UPSTREAM_COMMIT||
  m.verifiedAgainstPinnedSource!==true||
  m.originalVertexUVOnly!==true||m.sourceGeometryRegisteredOnlyToOriginalObj!==true||
  m.stagePlayableAuthority!=='NONE'||m.productionAuthorization!==false||
  m.actorMatricesRecovered!==false||m.physicsSolidsAdded!==0||
  m.navigationLinksAdded!==0||m.scoreableSurfacesAdded!==0||
  m.totalTriangles!==57578||
  !Number.isSafeInteger(m.triangleCountWithoutSourceUV)||
  m.triangleCountWithoutSourceUV<0||m.triangleCountWithoutSourceUV>2000||
  !Number.isSafeInteger(m.missingUVVertices)||m.missingUVVertices<0||
  !Number.isSafeInteger(m.groupsRequiringFlatFallback)||
  m.groupsRequiringFlatFallback<0||m.groupsRequiringFlatFallback>54||
  !Array.isArray(m.materials)||m.materials.length<10||m.materials.length>54||
  !Array.isArray(m.textureFiles)||m.textureFiles.length>20||
  !Array.isArray(m.textures)||m.textures.length!==m.textureFiles.length)
  throw Error('T21_F3L_ORIGINAL_SOURCE_UV_NOT_AUTHORIZED');
 const materials=new Set(),textures=new Set<string>();
 let total=0;
 for(let i=0;i<m.materials.length;i++){
  const a=m.materials[i]!;
  if(!/^Fld_Temple01_[A-Za-z0-9_.-]+$/.test(a.name)||
     materials.has(a.name)||!KINDS.includes(a.kind)||
     a.file!=='f3l-original-uv-'+String(i+1).padStart(2,'0')+'.bin'||
     !Number.isSafeInteger(a.triangles)||a.triangles<1||
     !Number.isSafeInteger(a.bytes)||a.bytes!==a.triangles*60||
     !/^[0-9a-f]{64}$/.test(a.sha256)||
     (a.texture!==null&&!/^[A-Za-z0-9_.-]+_Alb\.png$/.test(a.texture)))
   throw Error('T21_F3L_INVALID_SOURCE_MATERIAL_MESH');
  materials.add(a.name);total+=a.triangles;
  if(a.texture)textures.add(a.texture);
 }
 if(total!==57578)throw Error('T21_F3L_MATERIAL_GEOMETRY_PARITY_FAILURE');
 for(const item of m.textures){
  if(!/^[A-Za-z0-9_.-]+_Alb\.png$/.test(item.file)||
     !Number.isSafeInteger(item.bytes)||item.bytes<60||item.bytes>10000000||
     !/^[0-9a-f]{64}$/.test(item.sha256)||
     textures.has('seen:'+item.file))
   throw Error('T21_F3L_UNTRUSTED_SOURCE_TEXTURE');
  textures.add('seen:'+item.file);
 }
 const expected=[...textures].filter(x=>!x.startsWith('seen:')).sort();
 const files=[...m.textureFiles].sort();
 if(expected.length!==files.length||expected.some((name,i)=>name!==files[i])||
    m.textures.some(t=>!files.includes(t.file)))
  throw Error('T21_F3L_TEXTURE_LIST_DRIFT');
 return {triangles:total,materialGroups:m.materials.length,
  verifiedTextures:files.length,physicsSolidsAdded:0 as const,
  sourceOnly:true as const,productionAuthorized:false as const};
}
function normals(points:Float32Array){
 const n=new Float32Array(points.length);
 for(let i=0;i<points.length;i+=9){
  const ax=points[i+3]!-points[i]!,ay=points[i+4]!-points[i+1]!,
   az=points[i+5]!-points[i+2]!;
  const bx=points[i+6]!-points[i]!,by=points[i+7]!-points[i+1]!,
   bz=points[i+8]!-points[i+2]!;
  let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
  const d=Math.hypot(x,y,z)||1;x/=d;y/=d;z/=d;
  for(let k=0;k<9;k+=3){n[i+k]=x;n[i+k+1]=y;n[i+k+2]=z;}
 }
 return n;
}
function createSourceTriangleMesh(
 app:AppBase,pos:Float32Array,uv?:Float32Array,nonIndexed=false
){
 const mesh=new Mesh(app.graphicsDevice);
 mesh.setPositions(pos);
 mesh.setNormals(normals(pos));
 if(uv)mesh.setUvs(0,uv);
 // The whole F4 pack already stores every triangle corner in draw order.
 if(!nonIndexed){
  const indices=new Uint32Array(pos.length/3);
  for(let i=0;i<indices.length;i++)indices[i]=i;
  mesh.setIndices(indices);
 }
 mesh.update();
 return mesh;
}
// Only hash-pinned F4 asset bytes may use browser caching. Never cache
// the manifest or accept stale/invalid bytes. A failed cache read reloads.
async function readVerifiedWithCache(preferCache:boolean,read:(cache:RequestCache)=>Promise<ArrayBuffer>):Promise<ArrayBuffer>{
 if(preferCache){
  try{return await read('force-cache');}
  catch{return await read('reload');}
 }
 return await read('no-store');
}
async function verifiedBuffer(url:string,bytes:number,hash:string,preferCache=false){
 return readVerifiedWithCache(preferCache,async cache=>{
  const r=await fetch(url,{cache});
  if(!r.ok)throw Error('F3L_MISSING_ORIGINAL_SOURCE_'+r.status);
  const b=await r.arrayBuffer();
  if(b.byteLength!==bytes)throw Error('F3L_SOURCE_FILE_SIZE_MISMATCH');
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)))
   .map(n=>n.toString(16).padStart(2,'0')).join('');
  if(sha!==hash)throw Error('F3L_SOURCE_FILE_HASH_MISMATCH');
  return b;
 });
}

/** Exactly PlayCanvas 2.22.1's standard opacityPS plus one screen-local
 * render-only attenuation term. This changes NO mesh vertices/UV/authority.
 * Never install except under explicit B256 nonproduction URL. */
const B256_OPACITY_GLSL=`
uniform float material_opacity;
uniform float material_alphaDitherScale;
uniform vec4 b256Aperture;
uniform vec2 b256InvViewport;
uniform float b256ApertureStrength;
void getOpacity() {
 dAlpha = material_opacity;
 #ifdef STD_OPACITY_TEXTURE
 dAlpha *= texture2DBias({STD_OPACITY_TEXTURE_NAME}, {STD_OPACITY_TEXTURE_UV}, textureBias).{STD_OPACITY_TEXTURE_CHANNEL};
 #endif
 #ifdef STD_OPACITY_VERTEX
 dAlpha *= clamp(vVertexColor.{STD_OPACITY_VERTEX_CHANNEL}, 0.0, 1.0);
 #endif
 vec2 screenUv=gl_FragCoord.xy*b256InvViewport;
 float aperture=1.0-smoothstep(0.57,1.0,
  length((screenUv-b256Aperture.xy)/b256Aperture.zw));
 dAlpha*=1.0-b256ApertureStrength*aperture;
}
`;
function physicalKey(v:readonly StageVector3[]):string{
 if(v.length!==3||v.some(p=>!p.every(Number.isFinite)))
  throw Error('F4_ORIGINAL_TRIANGLE_INVALID');
 return v.map(p=>p.map(x=>Math.round(x*1000)).join(','))
  .sort().join('|');
}
export function f4OriginalCollidingTriangles(stage:Pick<StageDefinition,'solids'>){
 const out=new Map<string,Set<string>>();
 for(const solid of stage.solids){
  if(!solid.id.startsWith('T21V28:F4-local-original:')||
     !solid.triangleMesh||!stageSolidCollisionEnabled(solid)||
     !stageSolidNavigationEnabled(solid))continue;
  const vs=stageSolidTriangleWorldVertices(solid),ids=solid.triangleMesh.indices;
  if(ids.length%3)throw Error('F4_SOURCE_FACE_COUNT');
  const keys=new Set<string>();
  for(let i=0;i<ids.length;i+=3){
   const a=vs[ids[i]!]!,b=vs[ids[i+1]!]!,c=vs[ids[i+2]!]!;
   if(!a||!b||!c)throw Error('F4_SOURCE_FACE_INDEX');
   keys.add(physicalKey([a,b,c]));
  }
  if(keys.size!==ids.length/3)throw Error('F4_DUPLICATE_SOURCE_FACE');
  out.set(solid.id,keys);
 }
 return out;
}
/** Research-only source UV support: uses existing Rapier physics and
 * navigation-authorized stage solids. Never creates any collision. */
export type F4OriginalFootProbe=(point:StageVector3)=>{
 solidId:string;surfaceY:number}|null;
/** Seven barycentric samples including all edges and the center. Decline
 * large faces, steep decorations, inferred repairs and holes. */
export function f4UvFaceHasPhysicalSupport(
 v:readonly StageVector3[],probe:F4OriginalFootProbe):boolean{
 if(v.length!==3||v.some(p=>p.some(q=>!Number.isFinite(q))))return false;
 const a=v[0]!,b=v[1]!,c=v[2]!;
 const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
 const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
 const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
 const area2=Math.hypot(nx,ny,nz);
 if(area2<.003||area2>3.2||Math.abs(ny)/area2<.78||
  Math.hypot(ux,uz)>2.5||Math.hypot(vx,vz)>2.5||
  Math.hypot(c[0]-b[0],c[2]-b[2])>2.5)return false;
 const weights=[[.85,.075,.075],[.075,.85,.075],[.075,.075,.85],
  [.5,.5,0],[0,.5,.5],[.5,0,.5],[1/3,1/3,1/3]] as const;
 let id:string|null=null;
 for(const [wa,wb,wc] of weights){
  const p:StageVector3=[a[0]*wa+b[0]*wb+c[0]*wc,
   a[1]*wa+b[1]*wb+c[1]*wc,
   a[2]*wa+b[2]*wb+c[2]*wc];
  const hit=probe(p);
  if(!hit||!Number.isFinite(hit.surfaceY)||
   hit.solidId.startsWith('T21V28:F4-photo-reconstruction:')||
   Math.abs(hit.surfaceY-p[1])>.075||
   (id!==null&&id!==hit.solidId))return false;
  id=hit.solidId;
 }
 return id!==null;
}
/** The three canonical SOURCE diagnostic passes B259/B260/B261 depend on
 * exactly one original material node named *_NO_COLLISION. The newer F4
 * research mesh partitions MUST NEVER change canonical SOURCE identity. */
export function f3lOriginalMaterialNodeName(
 materialName:string,f4Local:boolean,exact:boolean,supported:boolean):string{
 const suffix=!f4Local?'_NO_COLLISION':exact?'_EXACT_F4':
  supported?'_F4_SUPPORTED':'_OPTICAL_ONLY';
 return 'T21F3L:ORIGINAL_STATIC_'+materialName+suffix;
}
export function f4PartitionOriginalUv(
 pos:Float32Array,existing:ReadonlySet<string>,
 probe?:F4OriginalFootProbe,budget?:{remaining:number}){
 if(pos.length%9)throw Error('F4_INVALID_UV_TRIANGLES');
 const backed:number[]=[],supported:number[]=[],unbacked:number[]=[],
  matched=new Set<string>();
 const dy=audit.projectNormalization.modelToProjectYOffset;
 for(let i=0;i<pos.length;i+=9){
  const world:StageVector3[]=[];
  for(let j=i;j<i+9;j+=3){
   const [x,z]=undertowTemple01ModelXZToProjectXZ([pos[j]!,pos[j+2]!]);
   world.push([x,pos[j+1]!+dy,z]);
  }
  const key=physicalKey(world),found=existing.has(key);
  if(found)matched.add(key);
  const tryProbe=!found&&!!probe&&!!budget&&budget.remaining>=7;
  if(tryProbe)budget.remaining-=7;
  const observed=tryProbe&&f4UvFaceHasPhysicalSupport(world,probe!);
  (found?backed:observed?supported:unbacked).push(i/3,i/3+1,i/3+2);
 }
 return {backed:new Uint32Array(backed),supported:new Uint32Array(supported),
  unbacked:new Uint32Array(unbacked),matched};
}

const BASE_COLOR:Record<Kind,[number,number,number]>={
 FLOOR:[.46,.53,.59],SLOPE:[.64,.59,.47],METAL:[.40,.47,.51],
 GLASS:[.32,.67,.76],SUPPORT:[.54,.57,.59],STRUCTURE:[.49,.53,.56],
 DETAIL:[.66,.65,.56]
};
function recordF4StartupTiming(app:AppBase,name:string,start:number){
 const canvas=app.graphicsDevice.canvas as HTMLCanvasElement|null;
 if(!canvas||!new URL(location.href).searchParams.has('t21F4Central'))return;
 let timing:Record<string,number>={};
 try{timing=JSON.parse(canvas.dataset.t21F4StartupTiming??'{}');}catch{}
 timing[name]=Math.round((performance.now()-start)*10)/10;
 canvas.dataset.t21F4StartupTiming=JSON.stringify(timing);
}
export function f4OriginalFloorMaterialCandidate(kind:Kind,name:string):boolean{
 return kind==='FLOOR'||kind==='SLOPE'||
  /^Fld_Temple01_FloorLine[0-9]{2}$/.test(name);
}
/** Candidate geometry for wall extraction; exact steep faces and live Rapier
 * backing are still mandatory before any provisional Paintable surface exists. */
export function f4OriginalWallMaterialCandidate(kind:Kind):boolean{
 return kind==='FLOOR';
}
export async function loadF3lTexturedSource(
 app:AppBase,b256Research=false,b257Research=false,
 f4RetainedSeedModelVertices?:{
  center:Float32Array;ingress:Float32Array;walkable:Float32Array;
  materials:readonly {kind:Kind;positions:Float32Array}[]
 },f4VisualPolish=false){
 const f3lStarted=performance.now();
 const base=new URL('t21-f3g-source/',document.baseURI).toString();
 let phaseStarted=performance.now();
 const response=await fetch(base+'f3l-original-textured.json',{cache:'no-store'});
 if(response.status===404)return null;
 if(!response.ok)throw Error('T21_F3L_ORIGINAL_MATERIAL_PACK_HTTP_'+response.status);
 const manifest=await response.json() as F3lManifest;
 const gate=auditF3lManifest(manifest);
 recordF4StartupTiming(app,'manifestFetchAuditMs',phaseStarted);
 const polish=!!f4RetainedSeedModelVertices&&f4VisualPolish&&!b256Research&&!b257Research;
 const floorTextures=new Set(polish?manifest.materials.filter(m=>
  m.kind==='FLOOR'||m.kind==='SLOPE').map(m=>m.texture):[]);
 const root=new Entity('T21F3L:PINNED_UV_TEXTURES_VISUAL_ONLY');
 root.enabled=false;
 const gpuTextures:Texture[]=[];
 const textureMap=new Map<string,Texture>();
 const materialInstances:{kind:Kind;name:string;material:StandardMaterial;entity:Entity}[]=[];
 const b256Materials:StandardMaterial[]=[];
 const b257OriginalStaticMeshes:B257OpticalMesh[]=[];
 // These exact SHA-checked render positions are retained only in the explicit
 // F4 local Trimesh study; the standard SOURCE mode allocates nothing extra.
 const f4ResearchPositionGroups:Float32Array[]=[];
 let b256ApertureRequested=false;
 const applyB256=(width:number,height:number)=>{
  if(width<=0||height<=0||!Number.isFinite(width)||!Number.isFinite(height))
   throw Error('B256_BAD_VIEWPORT');
  for(const m of b256Materials){
   m.setParameter('b256Aperture',B256_APERTURE_FOCUS);
   m.setParameter('b256InvViewport',new Float32Array([1/width,1/height]));
   m.setParameter('b256ApertureStrength',
    b256ApertureRequested&&visualMode==='INK_SAFE_REVIEW'?.87:0);
  }
 };

 let visualMode:F3lStageReadabilityMode='ORIGINAL_UV';
 let registeredFloorPriority=false;
 try{
  phaseStarted=performance.now();
  const textures=await Promise.all(manifest.textures.map(async file=>{
   const bytes=await verifiedBuffer(base+'f3l-textures/'+file.file,file.bytes,file.sha256,!!f4RetainedSeedModelVertices);
   const blobUrl=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
   const img=new Image();
   try{
    await new Promise<void>((ok,no)=>{
     img.onload=()=>ok();
     img.onerror=()=>no(Error('F3L_ORIGINAL_PNG_DECODE_FAILED'));
     img.src=blobUrl;
    });
   }finally{URL.revokeObjectURL(blobUrl);}
   const t=new Texture(app.graphicsDevice,{
    name:'F3L_SOURCE_'+file.file,minFilter:FILTER_LINEAR_MIPMAP_LINEAR,
    magFilter:FILTER_LINEAR,addressU:ADDRESS_REPEAT,addressV:ADDRESS_REPEAT,
    mipmaps:true
   });
   t.setSource(img);
   if(polish&&floorTextures.has(file.file))
    t.anisotropy=f4FloorAnisotropy(app.graphicsDevice.maxAnisotropy);
   gpuTextures.push(t);
   return [file.file,t] as const;
  }));
  for(const [name,tex] of textures)textureMap.set(name,tex);
  recordF4StartupTiming(app,'textureFetchDecodeUploadMs',phaseStarted);
  // F4: all material buffers total exactly 57,578 * 60 bytes after the
  // manifest gate. Fetch/hash in parallel, then install in manifest order.
  // Each buffer still passes its existing byte-length and SHA-256 checks.
  phaseStarted=performance.now();
  const f4VerifiedGeometry=f4RetainedSeedModelVertices?
   await Promise.all(manifest.materials.map(material=>
    verifiedBuffer(base+material.file,material.bytes,material.sha256,true))):null;
  if(f4VerifiedGeometry)recordF4StartupTiming(app,'geometryFetchAndHashMs',phaseStarted);
  phaseStarted=performance.now();
  for(const [materialIndex,material] of manifest.materials.entries()){
   const buf=f4VerifiedGeometry?f4VerifiedGeometry[materialIndex]!
    :await verifiedBuffer(base+material.file,material.bytes,material.sha256);
   const floats=new Float32Array(buf);
   const pos=new Float32Array(material.triangles*9);
   const uv=new Float32Array(material.triangles*6);
   for(let i=0,j=0,k=0;i<floats.length;i+=5){
    pos[j++]=floats[i]!;pos[j++]=floats[i+1]!;pos[j++]=floats[i+2]!;
    uv[k++]=floats[i+3]!;uv[k++]=floats[i+4]!;
   }
   if(f4RetainedSeedModelVertices)f4ResearchPositionGroups.push(pos);
   const mesh=createSourceTriangleMesh(app,pos,uv,!!f4RetainedSeedModelVertices);
   // Only exact, already SHA256-verified source position buffers. No
   // inferred instance transform or synthetic collision.
   if(b257Research)b257OriginalStaticMeshes.push({
    name:material.name,kind:material.kind,vertices:pos
   });
   const m=new StandardMaterial();
   const [red,green,blue]=BASE_COLOR[material.kind];
   const tex=material.texture?textureMap.get(material.texture):undefined;
   m.diffuse=new Color(...(tex?[1,1,1] as [number,number,number]:
    [red,green,blue] as [number,number,number]));
   if(tex)m.diffuseMap=tex;
   m.cull=CULLFACE_NONE;
   // Whole F4 exposes the underside of the same source faces at cuts and
   // steps. Light each visible side with its own facing normal.
   m.twoSidedLighting=!!f4RetainedSeedModelVertices;
   // FloorLine04 meets FloorConcrete03 at the exact same height on the
   // first landing. Give the original marking stable depth priority over
   // the concrete, with the registered ink pass in front of both.
   // All verified floor markings can meet the underlying concrete at
   // the same depth, not just the original first-drop marking.
   if(f4RetainedSeedModelVertices&&/^Fld_Temple01_FloorLine[0-9]{2}$/.test(material.name)){
    m.depthBias=-1;
    m.slopeDepthBias=-.25;
   }
   // Keep the verified albedo/UV and the original render batches. The
   // pack's generic METAL bucket also contains WallConcrete00.
   const matteTerrain=!!f4RetainedSeedModelVertices&&
    /^Fld_Temple01_(?:FloorConcrete0[0-3]|WallConcrete00|FloorGrass00)$/.test(material.name);
   m.useMetalness=true;
   m.metalness=matteTerrain?0:material.kind==='METAL'?.32:.10;
   m.gloss=!matteTerrain&&material.kind==='METAL'?.48:.23;
   const look=polish?f4StageMaterialLook(material.kind,matteTerrain):null;
   if(look){m.metalness=look.metalness;m.gloss=look.gloss;}
   applyF3lReadability(m,material.kind,visualMode,false,material.name);
   if(b256Research&&b256OpticalMaterialEligible(material.kind)){
    m.getShaderChunks(SHADERLANGUAGE_GLSL).set('opacityPS',B256_OPACITY_GLSL);
    m.shaderChunksVersion='2.22';
    m.update();
    b256Materials.push(m);
    m.setParameter('b256Aperture',B256_APERTURE_FOCUS);
    m.setParameter('b256InvViewport',new Float32Array([1,1]));
    m.setParameter('b256ApertureStrength',0);
   }
   const object=new Entity('T21F3L:ORIGINAL_STATIC_'+material.name+'_NO_COLLISION');
   object.addComponent('render',{meshInstances:[new MeshInstance(mesh,m)],
    castShadows:false,receiveShadows:false});
   root.addChild(object);
   materialInstances.push({kind:material.kind,name:material.name,
    material:m,entity:object});
  }
  recordF4StartupTiming(app,'terrainMeshConstructionMs',phaseStarted);
  if(f4RetainedSeedModelVertices){
   for(const {kind,positions} of f4RetainedSeedModelVertices.materials){
    const material=new StandardMaterial();
    material.diffuse=new Color(...BASE_COLOR[kind]);
    material.cull=CULLFACE_NONE;
    material.twoSidedLighting=true;
    const look=polish?f4StageMaterialLook(kind,kind==='FLOOR'||kind==='SLOPE'):null;
    if(look){material.useMetalness=true;material.metalness=look.metalness;material.gloss=look.gloss;}
    const name='T21F4:RETAINED_LOCAL_TERRAIN_'+kind;
    applyF3lReadability(material,kind,visualMode);
    // Retained local pieces are part of the physical mesh but may share
    // a coplanar seam with the textured original. Prefer original albedo
    // at such seams; keep the real depth test on for raised pieces.
    material.depthBias=1;material.slopeDepthBias=.25;
    const mesh=createSourceTriangleMesh(app,positions,undefined,true);
    const terrain=new Entity(name);
    terrain.addComponent('render',{meshInstances:[new MeshInstance(mesh,material)],
     castShadows:false,receiveShadows:false});
    root.addChild(terrain);
    materialInstances.push({kind,name,material,entity:terrain});
   }
  }
 }catch(err){
  root.destroy();for(const t of gpuTextures)t.destroy();
  throw err;
 }
 app.root.addChild(root);
 recordF4StartupTiming(app,'f3lTotalMs',f3lStarted);
 return {
  root,manifest,gate,disable(){root.enabled=false;},
  /** Verified F3L positions transformed with the very same matrix as the
   * live PlayCanvas parent. Consume once for local F4 Rapier and Recast. */
  takeWholeF4ResearchWorldVertices(){
   if(!f4RetainedSeedModelVertices||
      f4ResearchPositionGroups.length!==manifest.materials.length)
    throw Error('T21_F4_RESEARCH_F3L_MESH_NOT_COLLECTED');
   const transformStarted=performance.now();
   const worldTransform=root.getWorldTransform();
   const local=new Vec3(),global=new Vec3();
   const toWorld=(groups:readonly Float32Array[],length:number)=>{
    const vertices=new Float32Array(length);
    let i=0;
    for(const group of groups){
     for(let j=0;j<group.length;j+=3){
      worldTransform.transformPoint(local.set(group[j]!,group[j+1]!,group[j+2]!),global);
      vertices[i++]=global.x;vertices[i++]=global.y;vertices[i++]=global.z;
     }
    }
    if(i!==vertices.length)throw Error('T21_F4_RESEARCH_TRIANGLE_DRIFT');
    return vertices;
   };
   const originalStatic=toWorld(f4ResearchPositionGroups,manifest.totalTriangles*9);
   // Real Pulse Sprayer wall contacts measured on Rapier match pinned
   // WallMetal00 source planes. Add this exact source group; every emitted
   // cell still needs its source mask and live Rapier backing below.
   const concreteGroups=f4ResearchPositionGroups.filter((_,i)=>
    /^Fld_Temple01_(?:WallConcrete00|WallFence00|WallMetal00)$/.test(
     manifest.materials[i]?.name??''));
   // Exact retained support faces (including the central raised-step sides)
   // already live in the same verified F4 Rapier collider. The former wall
   // input omitted them because it only selected the WallConcrete material.
   // Cell admission still requires this source geometry and live Rapier
   // backing in prepareF4ProvisionalWalls.
   const retainedSupportGroups=f4RetainedSeedModelVertices.materials
    .filter(group=>group.kind==='SUPPORT').map(group=>group.positions);
   const originalFloorWallGroups=f4ResearchPositionGroups.filter((_,i)=>
    f4OriginalWallMaterialCandidate(manifest.materials[i]?.kind??'DETAIL'));
   const wallGroups=[...concreteGroups,...originalFloorWallGroups,...retainedSupportGroups];
   const baseWalls=toWorld(wallGroups,wallGroups.reduce((n,g)=>n+g.length,0));
   const witness=traceF4WallWitness(originalStatic,manifest.materials,F4_WALL_CONTACT_WITNESS);
   let wallConcreteWorld=baseWalls;
   if(witness){
    // Existing admitted materials already contribute their exact faces.
    const alreadyIncluded=/^Fld_Temple01_(?:WallConcrete00|WallFence00|WallMetal00)$/.test(witness.material);
    if(!alreadyIncluded){
     wallConcreteWorld=new Float32Array(baseWalls.length+witness.vertices.length);
     wallConcreteWorld.set(baseWalls);wallConcreteWorld.set(witness.vertices,baseWalls.length);
    }
    console.info('F4_WALL_CONTACT_SOURCE',{material:witness.material,triangle:witness.triangle,
     distance:witness.distance,localTriangles:witness.vertices.length/9,alreadyIncluded});
   }else console.info('F4_WALL_CONTACT_SOURCE',{status:'UNRESOLVED'});
   // Whole F4 physically installs every verified original source material.
   // Admit source FLOOR/SLOPE classes and original FloorLine faces; each
   // raster cell still needs geometric mask and live Rapier support. The
   // material class alone never grants a paintable cell.
   const floorGroups=f4ResearchPositionGroups.filter((_,i)=>{
    const material=manifest.materials[i];
    return !!material&&f4OriginalFloorMaterialCandidate(material.kind,material.name);
   });
   // The retained center/ingress faces are also in the installed collider.
   // Previously they were omitted from the additional-floor candidates.
   // Submit exactly those same faces; extractor slope/mask and Rapier
   // backing, not a material guess, decide which cells are admitted.
   floorGroups.push(f4RetainedSeedModelVertices.center,f4RetainedSeedModelVertices.ingress);
   const floorConcreteWorld=toWorld(floorGroups,floorGroups.reduce((n,g)=>n+g.length,0));
   const {center,ingress,walkable}=f4RetainedSeedModelVertices;
   const retainedSeed=toWorld([center,ingress],center.length+ingress.length);
   // Keep the diagnostic count for the former material-selected input.
   const walkableTriangleCount=manifest.materials.reduce((count,material)=>
    /^Fld_Temple01_Floor(?:Concrete0[0-3]|Slope00)$/.test(material.name)
     ?count+material.triangles:count,walkable.length/9);
   // Feed Recast the same world-space triangles as the Rapier collider.
   const wholeNavWorld=new Float32Array(originalStatic.length+retainedSeed.length);
   wholeNavWorld.set(originalStatic);
   wholeNavWorld.set(retainedSeed,originalStatic.length);
   f4ResearchPositionGroups.length=0;
   recordF4StartupTiming(app,'worldVertexExtractionMs',transformStarted);
   const traceWallContacts=(contacts:readonly {point:readonly number[];normal:readonly number[]}[])=>{
    const seen=new Set<string>(),out:{material:string;triangle:number;distance:number;
     localTriangles:number;admittedMaterial:boolean;
     candidateRows:readonly {planeKey:string;cellsWithoutMeasuredCell:number;
      cellsWithMeasuredCell:number;legacyCandidate:boolean}[]}[]=[];
    for(const contact of contacts.slice(-64)){
     if(!contact.point||!contact.normal||contact.point.length!==3||contact.normal.length!==3)continue;
     let n=contact.normal.map(Number),length=Math.hypot(...n);
     if(!Number.isFinite(length)||length<.99||length>1.01)continue;
     n=n.map(value=>value/length);
     if(n[0]!<-1e-6||(Math.abs(n[0]!)<=1e-6&&n[2]!<0))n=n.map(value=>-value);
     const plane=n.reduce((sum,value,i)=>sum+value*contact.point[i]!,0);
     const key=[...n.map(value=>Math.round(value*50)),Math.round(plane*4)].join(':');
     if(seen.has(key))continue;seen.add(key);
     const source=traceF4WallWitness(originalStatic,manifest.materials,
      {point:contact.point,normal:contact.normal});
     if(source){
      const witness={point:contact.point,normal:contact.normal};
      const rows=extractF4ConcreteWallTiles(wallConcreteWorld,64,true,.35,witness),
       candidateRows=rows.filter(row=>f4WallRowContainsWitness(row,witness)).map(row=>{
        const u=contact.point.reduce((sum,value,i)=>sum+value*row.uAxis[i]!,0)-row.minU,
         v=contact.point.reduce((sum,value,i)=>sum+value*row.vAxis[i]!,0)-row.minV,
         x=Math.floor(u/.125),y=Math.floor(v/.125),index=y*48+x,
         other=Uint8Array.from(row.mask);
        if(index>=0&&index<other.length)other[index]=0;
        return {planeKey:row.planeKey,cellsWithoutMeasuredCell:other.reduce((sum,value)=>sum+value,0),
         cellsWithMeasuredCell:row.cells,legacyCandidate:row.legacyCandidate===true};
       });
      out.push({material:source.material,triangle:source.triangle,
       distance:source.distance,localTriangles:source.vertices.length/9,
       admittedMaterial:f4OriginalWallMaterialCandidate(
        manifest.materials.find(material=>material.name===source.material)?.kind??'DETAIL')||
        /^Fld_Temple01_(?:WallConcrete00|WallFence00|WallMetal00)$/.test(source.material),
       candidateRows});
     }
     else out.push({material:'UNRESOLVED',triangle:-1,distance:Infinity,
      localTriangles:0,admittedMaterial:false,candidateRows:[]});
     if(out.length>=12)break;
    }
    return {traced:out.length,contacts:out,note:'Exact original-static source triangle match within the measured Rapier wall plane; diagnostic only, grants no paint authority.'};
   };
   return {originalStatic,retainedSeed,walkableTriangleCount,wholeNavWorld,wallConcreteWorld,floorConcreteWorld,traceWallContacts};
  },
  getReadabilityMode:()=>visualMode,
  setReadabilityMode(mode:F3lStageReadabilityMode){
   if(!F3L_STAGE_READABILITY_MODES.includes(mode))
    throw Error('T21_W10B30_INVALID_SOURCE_REVIEW_VISUAL_MODE');
   if(mode===visualMode)return visualMode;
   for(const entry of materialInstances)
    applyF3lReadability(entry.material,entry.kind,mode,
     registeredFloorPriority,entry.name);
   visualMode=mode;
   // A different research UV mode must never retain an invisible aperture.
   if(b256Research)applyB256(app.graphicsDevice.width,app.graphicsDevice.height);
   return visualMode;
  },
  setRegisteredFloorPriority(on:boolean){
   if(typeof on!=='boolean')throw Error('T21_F3L_BAD_FLOOR_VISUAL_PRIORITY');
   if(on===registeredFloorPriority)return;
   registeredFloorPriority=on;
   for(const entry of materialInstances){
    entry.entity.enabled=f3lNativePlayerShouldRenderSourceMaterial(on,entry.name);
    applyF3lReadability(entry.material,entry.kind,visualMode,on,entry.name);
   }
  },
  auditB257OriginalStaticRay(from:Vec3,to:Vec3){
   if(!b257Research||b257OriginalStaticMeshes.length!==manifest.materials.length)
    throw Error('B257_ORIGINAL_OPTICAL_MESHES_NOT_VERIFIED');
   return traceB257SourceOpticalRays(b257OriginalStaticMeshes,from,to);
  },
  setB256OpticalAperture(on:boolean,width:number,height:number){
   if(!b256Research||b256Materials.length===0||
      (on&&visualMode!=='INK_SAFE_REVIEW'))
    throw Error('B256_NOT_VERIFIED_INK_SAFE_OPTICAL_REVIEW');
   b256ApertureRequested=on;
   applyB256(width,height);
   return {enabled:on,affectedMaterialGroups:b256Materials.length,
    sourceTrianglesUnchanged:57578,originalUvAltered:false,
    physicalSolidsAdded:0,navLinksAdded:0,scoreablesAdded:0,
    researchOnly:true,productionAuthorized:false};
  },
  b30NonGameplayAuthority:{
   fullOriginalSourceTriangles:57578,
   originalUVAndAlbedoUnmodified:true as const,
   sourceOpticalOnly:true as const,
   newCollision:0 as const,
   newNavigation:0 as const,
   scoredTurf:0 as const,
   actorInstanceTransformsRecovered:false as const,
   playableSourceFootpathsCertified:false as const,
   productionAuthorized:false as const
  }
 };
}
