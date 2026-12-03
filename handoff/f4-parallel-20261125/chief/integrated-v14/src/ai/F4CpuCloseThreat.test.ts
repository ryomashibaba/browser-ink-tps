import {describe,expect,it,vi} from 'vitest';
import {chooseF4PhysicalSight,reuseF4PhysicalSight} from './F4CpuAttackPolicy.mjs';

const origin={x:0,y:0,z:0};
const far={id:'far',body:{x:0,y:0,z:8}};
const close={id:'close',body:{x:1,y:0,z:0}};
const tactics={weaponClass:'CHARGER',retainedTarget:far.id,allyTargets:[far.id]};
const range=16;
const cache={origin,target:far.body,frame:101,actorId:far.id};

describe('F4 playable CPU responds to a close threat during its sight cache',()=>{
  it('requests a fresh ray for a close enemy even when the far retaliation target is still valid',()=>{
    const enemies=[far,close];
    expect(reuseF4PhysicalSight(cache,102,origin,enemies,range)).toEqual(far.body);
    expect(reuseF4PhysicalSight(cache,102,origin,enemies,range,tactics)).toBeNull();
    const stageBlocks=vi.fn(()=>false);
    expect(chooseF4PhysicalSight(origin,enemies,stageBlocks,far.id,range,range,tactics))
      .toEqual({actorId:close.id,target:close.body,rays:1,coverRejects:0});
    expect(stageBlocks).toHaveBeenCalledExactlyOnceWith(origin,close.body);
  });

  it('keeps the far target when the close body is behind real cover',()=>{
    const enemies=[far,{...close,alternateHitPoints:[{...close.body,y:.3}]}];
    expect(reuseF4PhysicalSight(cache,102,origin,enemies,range,tactics)).toBeNull();
    const stageBlocks=vi.fn((_from:typeof origin,to:typeof origin)=>to.x===close.body.x);
    expect(chooseF4PhysicalSight(origin,enemies,stageBlocks,far.id,range,range,tactics))
      .toEqual({actorId:far.id,target:far.body,rays:3,coverRejects:2});
    expect(stageBlocks).toHaveBeenLastCalledWith(origin,far.body);
  });

  it('uses a real exposed hit-volume sample rather than a covered center',()=>{
    const exposed={...close.body,y:.3};
    const stageBlocks=vi.fn((_from:typeof origin,to:typeof origin)=>to===close.body);
    const enemies=[far,{...close,alternateHitPoints:[exposed]}];
    expect(reuseF4PhysicalSight(cache,102,origin,enemies,range,tactics)).toBeNull();
    expect(chooseF4PhysicalSight(origin,enemies,stageBlocks,null,range,range,tactics))
      .toEqual({actorId:close.id,target:exposed,rays:2,coverRejects:1});
  });

  it('refreshes a far cache when only a real vertical body sample crosses the close range',()=>{
    const exposed={x:1.8,y:1.4,z:0};
    const center={...exposed,y:1.79};
    const upper={id:'upper',body:center,alternateHitPoints:[exposed]};
    const enemies=[far,upper];
    const ray=vi.fn((_from:typeof origin,to:typeof origin)=>to===center);
    expect(reuseF4PhysicalSight(cache,102,origin,enemies,range,tactics)).toBeNull();
    expect(chooseF4PhysicalSight(origin,enemies,ray,far.id,range,range,tactics))
      .toEqual({actorId:upper.id,target:exposed,rays:1,coverRejects:0});
    const invalid={...upper,alternateHitPoints:[{...exposed,y:1.2}]};
    expect(reuseF4PhysicalSight(cache,102,origin,[far,invalid],range,tactics)).toEqual(far.body);
    expect(chooseF4PhysicalSight(origin,enemies,(_from,to)=>to.x!==0,far.id,range,range,tactics).actorId)
      .toBe(far.id);
  });

  it('does not use a covered nearby alternate to keep a farther cached aim',()=>{
    const center={x:1.8,y:1.79,z:0};
    const covered={...center,y:1.4};
    const opponent={id:'upper',body:center,alternateHitPoints:[covered]};
    const centerCache={...cache,target:center,actorId:opponent.id};
    const enemies=[opponent,close];
    const ray=vi.fn((_from:typeof origin,to:typeof origin)=>to===covered);
    expect(reuseF4PhysicalSight(centerCache,102,origin,[opponent],range,tactics)).toEqual(center);
    expect(reuseF4PhysicalSight(centerCache,102,origin,enemies,range,tactics)).toBeNull();
    expect(chooseF4PhysicalSight(origin,enemies,ray,opponent.id,range,range,tactics))
      .toEqual({actorId:close.id,target:close.body,rays:1,coverRejects:0});
    const savedNear={...cache,target:close.body,actorId:close.id};
    expect(reuseF4PhysicalSight(savedNear,102,origin,enemies,range,tactics)).toEqual(close.body);
  });

  it('tries the exposed urgent lane before a farther point on another actor',()=>{
    const covered={x:1.8,y:1.4,z:0};
    const farther={...covered,y:1.79};
    const alternate={id:'upper',body:farther,alternateHitPoints:[covered]};
    const exposed={id:'exposed',body:{x:-2.33,y:0,z:0}};
    const ray=vi.fn((_from:typeof origin,to:typeof origin)=>to===covered);
    expect(chooseF4PhysicalSight(origin,[alternate,exposed],ray,alternate.id,range,range,tactics))
      .toEqual({actorId:exposed.id,target:exposed.body,rays:2,coverRejects:1});
    expect(ray.mock.calls.map(([,to])=>to)).toEqual([covered,exposed.body]);
    const coverBoth=vi.fn((_from:typeof origin,to:typeof origin)=>to!==farther);
    expect(chooseF4PhysicalSight(origin,[alternate,exposed],coverBoth,alternate.id,range,range,tactics))
      .toEqual({actorId:alternate.id,target:farther,rays:3,coverRejects:2});
  });

  it('raychecks each coordinate once even if center and alternate probes repeat',()=>{
    const covered={...close.body};
    const visible={...covered,y:.3};
    const repeated={...close,alternateHitPoints:[covered,{...covered},visible,{...visible}]};
    const ray=vi.fn((_from:typeof origin,to:typeof origin)=>to.y===0&&to.x===close.body.x);
    expect(chooseF4PhysicalSight(origin,[repeated,far],ray,null,range,range,tactics))
      .toEqual({actorId:close.id,target:visible,rays:2,coverRejects:1});
    expect(ray.mock.calls.map(([,to])=>to)).toEqual([close.body,visible]);
  });

  it('does not break stable caches for distance, unreachable samples, or other sight modes',()=>{
    const vertical={id:'vertical',body:{x:0,y:5,z:0}};
    const impossible={id:'too-close',body:{x:0,y:0,z:.1},
      alternateHitPoints:[{x:.1,y:.3,z:.1},{x:0,y:.5,z:.1}]};
    expect(reuseF4PhysicalSight(cache,102,origin,[far,vertical,impossible],range,tactics)).toEqual(far.body);
    const nearCache={...cache,target:close.body,actorId:close.id};
    expect(reuseF4PhysicalSight(nearCache,102,origin,[far,close],range,tactics)).toEqual(close.body);
    expect(reuseF4PhysicalSight(cache,102,origin,[far,close],range)).toEqual(far.body);
  });
});


describe('F4 playable CPU balances retaliation with useful lanes',()=>{
 it('gives a nearby lane priority over an overcommitted far retaliation',()=>{
  const attacker={id:'attacker',body:{x:0,y:0,z:15}};
  const lane={id:'lane',body:{x:0,y:0,z:6}};
  const team={weaponClass:'SHOOTER',allyTargets:['attacker','attacker']};
  const open=vi.fn(()=>false);
  expect(chooseF4PhysicalSight(origin,[attacker,lane],open,attacker.id,16,16,team).actorId).toBe(lane.id);
  expect(chooseF4PhysicalSight(origin,[attacker,lane],open,attacker.id,16,16).actorId).toBe(attacker.id);
  expect(chooseF4PhysicalSight(origin,[attacker,lane],(_from,to)=>to.z===6,attacker.id,16,16,team).actorId).toBe(attacker.id);
 });

 it('retaliates between equivalent non-urgent lanes without changing near threat order',()=>{
  const left={id:'left',body:{x:-6,y:0,z:0}};
  const right={id:'right',body:{x:6,y:0,z:0}};
  const nearer={id:'nearer',body:{x:1.1,y:0,z:0}};
  const closeRetaliation={id:'near-aggressor',body:{x:1.8,y:0,z:0}};
  const kit={weaponClass:'SHOOTER'};
  expect(chooseF4PhysicalSight(origin,[left,right],()=>false,right.id,16,16,kit).actorId).toBe(right.id);
  expect(chooseF4PhysicalSight(origin,[closeRetaliation,nearer],()=>false,closeRetaliation.id,16,16,kit).actorId)
   .toBe(nearer.id);
 });
});

describe('F4 playable CPU rerays once when two teammates commit to the same distant enemy',()=>{
  const crowd={id:'crowd',body:{x:-6,y:0,z:0}};
  const split={id:'split',body:{x:6,y:0,z:0}};
  const stored={...cache,actorId:crowd.id,target:crowd.body,teamFocusCrowded:false};
  const crowded={weaponClass:'SHOOTER',retainedTarget:crowd.id,allyTargets:[crowd.id,crowd.id]};
  it('lets the third weapon switch to an equivalent exposed lane rather than reusing the old sight',()=>{
    expect(reuseF4PhysicalSight(stored,102,origin,[crowd,split],range,crowded)).toBeNull();
    const cast=vi.fn(()=>false);
    expect(chooseF4PhysicalSight(origin,[crowd,split],cast,null,range,range,crowded))
      .toEqual({actorId:split.id,target:split.body,rays:1,coverRejects:0});
    expect(cast).toHaveBeenCalledExactlyOnceWith(origin,split.body);
  });
  it('does not repeatedly refresh when the other lane is covered, or override urgent aim',()=>{
    const cast=vi.fn((_origin:typeof origin,to:typeof origin)=>to.x>0);
    expect(chooseF4PhysicalSight(origin,[crowd,split],cast,null,range,range,crowded))
      .toEqual({actorId:crowd.id,target:crowd.body,rays:2,coverRejects:1});
    const reconsidered={...stored,frame:102,teamFocusCrowded:true};
    expect(reuseF4PhysicalSight(reconsidered,103,origin,[crowd,split],range,crowded)).toEqual(crowd.body);
    expect(reuseF4PhysicalSight(stored,102,origin,[crowd],range,crowded)).toEqual(crowd.body);
    expect(reuseF4PhysicalSight(stored,102,origin,[crowd,split],range,{...crowded,allyTargets:[crowd.id]}))
      .toEqual(crowd.body);
    const urgent={...crowd,body:{x:-1,y:0,z:0}};
    expect(reuseF4PhysicalSight({...stored,target:urgent.body},102,origin,[urgent,split],range,crowded))
      .toEqual(urgent.body);
  });
});
