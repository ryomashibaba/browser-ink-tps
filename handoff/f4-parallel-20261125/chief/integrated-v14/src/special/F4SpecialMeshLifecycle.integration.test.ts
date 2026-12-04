import { Entity, MeshInstance, NullGraphicsDevice } from 'playcanvas';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Team } from '../ink/types';
import { F4SpecialRuntime } from './F4SpecialRuntime';

afterEach(()=>vi.restoreAllMocks());

describe('F4 special effect indexed meshes',()=>{
  for(const kind of ['ring','barrier'] as const) it('keeps indexed rendering valid after the last '+kind+' is disposed',()=>{
    const device=new NullGraphicsDevice({width:4,height:4} as HTMLCanvasElement);
    const root=new Entity('fx root');
    const links=new WeakMap<Entity,MeshInstance>();
    vi.spyOn(Entity.prototype,'addComponent').mockImplementation(function(this:Entity,name,data){
      const instances=(data as {meshInstances?:MeshInstance[]}|undefined)?.meshInstances;
      if(name==='render'&&instances?.length===1)links.set(this,instances[0]!);
      return null as never;
    });
    const runtime=Object.assign(Object.create(F4SpecialRuntime.prototype),{
      app:{graphicsDevice:device,root},visualMaterials:new Map(),barrierMaterials:new Map(),
    }) as {
      visual(name:string,type:'torus',team:Team.A|Team.B):Entity;
      barrierShell(team:Team.A|Team.B):Entity;
    };
    const next=(team:Team.A|Team.B)=>kind==='ring'?runtime.visual('test ring','torus',team):runtime.barrierShell(team);
    const dispose=(entity:Entity)=>{
      // Real PlayCanvas MeshInstance ref-counting, as RenderComponent does on removal.
      links.get(entity)!.destroy();
      entity.destroy();
    };
    const first=next(Team.A), second=next(Team.B);
    const mesh=links.get(first)!.mesh;
    expect(mesh.primitive[0]?.indexed).toBe(true);
    expect(mesh.indexBuffer[0]?.numIndices).toBeGreaterThan(0);
    expect(links.get(second)!.mesh).toBe(mesh);
    dispose(first);
    expect(mesh.indexBuffer[0]?.numIndices).toBeGreaterThan(0);
    dispose(second);
    expect(mesh.indexBuffer.length).toBe(0);

    const later=next(Team.A);
    const revived=links.get(later)!.mesh;
    expect(revived.primitive[0]?.indexed).toBe(true);
    expect(revived.indexBuffer[0]?.numIndices).toBeGreaterThan(0);
    expect(revived.vertexBuffer?.numVertices).toBeGreaterThan(0);
    expect(revived).not.toBe(mesh);
    dispose(later);
    root.destroy();
    device.destroy();
  });
});
