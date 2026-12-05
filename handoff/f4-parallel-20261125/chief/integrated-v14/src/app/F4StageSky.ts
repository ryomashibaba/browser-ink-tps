import {CULLFACE_FRONT,Entity,SEMANTIC_POSITION,ShaderMaterial} from 'playcanvas';

// A single camera-relative cube, evaluated in world direction. No stage
// geometry, paint, physics, navigation or additional light is registered.
const VS=`
attribute vec3 vertex_position;
uniform mat4 matrix_model;
uniform mat4 matrix_viewProjection;
varying vec3 vSkyDir;
void main(){
 vSkyDir=(matrix_model*vec4(vertex_position,0.0)).xyz;
 gl_Position=matrix_viewProjection*matrix_model*vec4(vertex_position,1.0);
 gl_Position.z=gl_Position.w*0.99999;
}`;
const FS=`
precision highp float;
varying vec3 vSkyDir;
uniform vec3 uSkySun;
void main(){
 vec3 d=normalize(vSkyDir);
 float height=smoothstep(-0.10,0.78,d.y);
 vec3 color=mix(vec3(0.72,0.77,0.79),vec3(0.29,0.42,0.56),height);
 float glow=pow(max(dot(d,normalize(uSkySun)),0.0),5.0);
 color+=vec3(0.075,0.053,0.026)*glow;
 gl_FragColor=vec4(color,1.0);
}`;
const VSW=`
attribute vertex_position: vec3f;
uniform matrix_model: mat4x4f;
uniform matrix_viewProjection: mat4x4f;
varying vSkyDir: vec3f;
@vertex
fn vertexMain(input:VertexInput)->VertexOutput{
 var output:VertexOutput;
 output.vSkyDir=(uniform.matrix_model*vec4f(input.vertex_position,0.0)).xyz;
 output.position=uniform.matrix_viewProjection*uniform.matrix_model*vec4f(input.vertex_position,1.0);
 output.position.z=output.position.w*0.99999;
 return output;
}`;
const FSW=`
varying vSkyDir: vec3f;
uniform uSkySun: vec3f;
@fragment
fn fragmentMain(input:FragmentInput)->FragmentOutput{
 let d=normalize(input.vSkyDir);
 let height=smoothstep(-0.10,0.78,d.y);
 var color=mix(vec3f(0.72,0.77,0.79),vec3f(0.29,0.42,0.56),height);
 let glow=pow(max(dot(d,normalize(uniform.uSkySun)),0.0),5.0);
 color+=vec3f(0.075,0.053,0.026)*glow;
 var output:FragmentOutput;
 output.color=vec4f(color,1.0);
 return output;
}`;

export function installF4StageSky(camera:Entity,sun:{x:number;y:number;z:number}):boolean{
 if(!camera.camera||![sun.x,sun.y,sun.z].every(Number.isFinite)||
  Math.hypot(sun.x,sun.y,sun.z)<1e-6)return false;
 if(camera.findByName('F4:OpticalSky'))return true;
 const material=new ShaderMaterial({uniqueName:'F4OpticalSkyV1',
  vertexGLSL:VS,fragmentGLSL:FS,vertexWGSL:VSW,fragmentWGSL:FSW,
  attributes:{vertex_position:SEMANTIC_POSITION}});
 const sky=new Entity('F4:OpticalSky');
 try{
  material.cull=CULLFACE_FRONT;material.depthWrite=false;material.depthTest=true;
  material.setParameter('uSkySun',new Float32Array([sun.x,sun.y,sun.z]));
  material.update();
  sky.addComponent('render',{type:'box',material,castShadows:false,
   receiveShadows:false,layers:[...camera.camera.layers]});
  sky.setLocalScale(160,160,160);camera.addChild(sky);
  sky.once('destroy',()=>material.destroy());
  return true;
 }catch{sky.destroy();material.destroy();return false;}
}
