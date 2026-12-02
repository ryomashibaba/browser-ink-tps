import {describe,it,expect} from 'vitest';
import {WEAPON_ORDER} from '../weapons/WeaponCatalog';
import {B367RealCpuCombatTimeline,type B367NativeCombatFrame}
 from './B367RealCpuCombatTimeline';
const sample=():B367NativeCombatFrame=>({
 enabled:true,nativeTick:100,stage:[25,17,26,0],
 matchState:'PLAYING',paused:false,stopReason:null,
 productionAuthorized:false,unrestricted4v4Certified:false,
 humanDirectHits:0,humanDirectSplats:0,cpuSplats:0,cpuRespawns:0,
 source:{enabled:true,physicalHumanCpuHpHits:0,
  events:[],syntheticHits:0,actorRelocations:0,scoreable:0,
  source:'25/17/26/0',opponentRoutesCertified:false,
  productionAuthorized:false},
 cpu:['A1','A2','A3','B1','B2','B3','B4'].map(id=>({
  id,lifeState:'ACTIVE' as const,rejoined:true,hp:100}))
});
const shot=(x:B367NativeCombatFrame,hpAfter=60)=>{
 x.nativeTick++;
 x.humanDirectHits++;
 x.source.physicalHumanCpuHpHits++;
 x.cpu[3]!.hp=hpAfter;
 x.source.events=[...x.source.events,{sequence:x.source.physicalHumanCpuHpHits,
  nativeFrame:x.nativeTick,botId:'B1',weaponId:'pulse-sprayer',
  hpBefore:100,hpAfter,actualHpLoss:100-hpAfter,
  lethalHpZero:hpAfter===0}];
};
describe('B367 original physical CPU damage and native life',()=>{
 it('never invents a hit from 7 real active CPUs or original paint',()=>{
  const a=new B367RealCpuCombatTimeline();
  expect(a.observe(sample())).toBeNull();
  expect(a.observe(sample())).toBeNull();
 });
 it('identifies actual projectile-to-specific-CPU HP, not generic hit marker',()=>{
  const a=new B367RealCpuCombatTimeline(),f=sample();
  expect(a.observe(f)).toBeNull();shot(f);
  expect(a.observe(f)).toMatchObject({
   state:'ACTUAL_HP_LOSS',actorId:'B1',
   certifiedDirectHumanDamage:true,gameplayWrites:0,
   sourceScoreablePromotions:0,officialWinner:'NONE',
   naturalEnemyRouteCertified:false});
  expect(a.observe(f)?.description).toContain('HP 100 → 60');
 });
 it('separates genuine lethal HP zero, native splat and actual respawn',()=>{
  const a=new B367RealCpuCombatTimeline(),f=sample();
  a.observe(f);shot(f,0);
  expect(a.observe(f)?.state).toBe('LETHAL_HP_ZERO_PENDING_SPLAT');
  f.nativeTick++;
  f.cpu[3]!.lifeState='SPLATTED';f.cpu[3]!.hp=0;
  f.humanDirectSplats=1;f.cpuSplats=1;
  expect(a.observe(f)?.state).toBe('ACTUAL_CPU_SPLAT');
  f.nativeTick+=150;f.cpu[3]!.lifeState='ACTIVE';
  f.cpu[3]!.rejoined=false; // actual native respawn is at original HIGH spawn
  f.cpu[3]!.hp=100;f.cpuRespawns=1;
  expect(a.observe(f)).toMatchObject({
   state:'ACTUAL_CPU_RESPAWN',actorId:'B1'});
 });
 it('never mistakes source shield absorption or CPU damage for a human hit',()=>{
  const a=new B367RealCpuCombatTimeline(),f=sample();
  a.observe(f);f.nativeTick+=10;
  f.cpu[3]!.hp=70;f.cpuSplats=0;
  expect(a.observe(f)).toBeNull();
  f.nativeTick++;
  f.source.physicalHumanCpuHpHits=1;
  // Missing physical projectile event and counter must fail closed.
  expect(a.observe(f)).toBeNull();
 });
 it('does not show HP damage absent from the actual named CPU',()=>{
  for(const realHp of [100,66]){
   const timeline=new B367RealCpuCombatTimeline(),frame=sample();
   timeline.observe(frame);shot(frame,60);
   frame.cpu[3]!.hp=realHp;
   expect(timeline.observe(frame)).toBeNull();
   expect(timeline.currentNotice(frame.nativeTick,true,false)).toBeNull();
  }
 });
 it('accepts two same-frame genuine hits with the true final lower CPU HP',()=>{
  const timeline=new B367RealCpuCombatTimeline(),frame=sample();
  timeline.observe(frame);shot(frame,65);
  frame.source.events=[...frame.source.events,{
   sequence:2,nativeFrame:frame.nativeTick,botId:'B1',
   weaponId:'pulse-sprayer',hpBefore:65,hpAfter:40,
   actualHpLoss:25,lethalHpZero:false
  }];
  frame.source.physicalHumanCpuHpHits=2;
  frame.humanDirectHits=2;
  frame.cpu[3]!.hp=40;
  expect(timeline.observe(frame)).toMatchObject({
   state:'ACTUAL_HP_LOSS',actorId:'B1',
   officialWinner:'NONE',gameplayWrites:0
  });
 });
 it('does not use an earlier hit as evidence when the final journal HP disagrees',()=>{
  const timeline=new B367RealCpuCombatTimeline(),frame=sample();
  timeline.observe(frame);shot(frame,65);
  frame.source.events=[...frame.source.events,{
   sequence:2,nativeFrame:frame.nativeTick,botId:'B1',
   weaponId:'pulse-sprayer',hpBefore:65,hpAfter:40,
   actualHpLoss:25,lethalHpZero:false
  }];
  frame.source.physicalHumanCpuHpHits=2;
  frame.humanDirectHits=2;
  expect(timeline.observe(frame)).toBeNull();
  expect(timeline.currentNotice(frame.nativeTick,true,false)).toBeNull();
 });
 it('refuses a fabricated event without a matching physical HP-hit count',()=>{
  const w=new B367RealCpuCombatTimeline(),f=sample();
  w.observe(f);
  shot(f,60);
  // An event alone is not enough: the true projectile counter must agree.
  f.source.physicalHumanCpuHpHits=0;
  f.humanDirectHits=0;
  expect(w.observe(f)).toBeNull();
  expect(w.currentNotice(f.nativeTick,true,false)).toBeNull();
 });
 it('refuses missing or extra events even with plausible human counters',()=>{
  for(const change of [
   (f:B367NativeCombatFrame)=>{f.source.events=[];},
   (f:B367NativeCombatFrame)=>{
    f.source.events=[...f.source.events,{
     ...f.source.events[0]!,sequence:2
    }];
   }
  ]){
   const w=new B367RealCpuCombatTimeline(),f=sample();
   w.observe(f);shot(f);change(f);
   expect(w.observe(f)).toBeNull();
   expect(w.currentNotice(f.nativeTick,true,false)).toBeNull();
  }
 });
 it('still accepts two genuine consecutive physical events',()=>{
  const w=new B367RealCpuCombatTimeline(),f=sample();
  w.observe(f);shot(f,65);
  expect(w.observe(f)?.state).toBe('ACTUAL_HP_LOSS');
  f.nativeTick++;
  f.humanDirectHits++;
  f.source.physicalHumanCpuHpHits++;
  f.source.events=[...f.source.events,{
   sequence:2,nativeFrame:f.nativeTick,botId:'B1',
   weaponId:'pulse-sprayer',hpBefore:65,hpAfter:40,
   actualHpLoss:25,lethalHpZero:false
  }];
  f.cpu[3]!.hp=40;
  expect(w.observe(f)).toMatchObject({
   state:'ACTUAL_HP_LOSS',actorId:'B1',
   certifiedDirectHumanDamage:true,officialWinner:'NONE'
  });
 });
 it('rejects tampered provenance, QA score, crossmap authorizations and gaps',()=>{
  for(const apply of [
   (x:B367NativeCombatFrame)=>{x.stage=[30,17,26,0];},
   (x:B367NativeCombatFrame)=>{x.source.syntheticHits=1;},
   (x:B367NativeCombatFrame)=>{x.source.actorRelocations=1;},
   (x:B367NativeCombatFrame)=>{x.source.scoreable=1;},
   (x:B367NativeCombatFrame)=>{x.source.opponentRoutesCertified=true;},
   (x:B367NativeCombatFrame)=>{x.productionAuthorized=true;},
   (x:B367NativeCombatFrame)=>{x.unrestricted4v4Certified=true;},
   (x:B367NativeCombatFrame)=>{x.source.events[0]!.botId='A1';},
   (x:B367NativeCombatFrame)=>{x.source.events[0]!.actualHpLoss=999;},
   (x:B367NativeCombatFrame)=>{x.source.events[0]!.sequence=3;},
   (x:B367NativeCombatFrame)=>{x.humanDirectHits=0;}
  ]){
   const f=sample();shot(f);apply(f);
   expect(new B367RealCpuCombatTimeline().observe(f)).toBeNull();
  }
 });
 it('hides notices when paused or expired, preserving actual source evidence',()=>{
  const a=new B367RealCpuCombatTimeline(),f=sample();
  a.observe(f);shot(f);f.paused=true;
  expect(a.observe(f)).toBeNull();
  f.paused=false;f.matchState='TIME_UP';
  expect(a.observe(f)).toBeNull();
 });
});

describe('B384 selected native weapon REAL CPU lifecycle observability',()=>{
 it('observes actual Dualies and Charger damage without inventing any hit',()=>{
  for(const weaponId of ['twin-comets','rail-charger','canopy-guard']){
   const w=new B367RealCpuCombatTimeline(),f=sample();
   expect(w.observe(f)).toBeNull();
   shot(f,35);f.source.events[0]!.weaponId=weaponId;
   expect(w.observe(f)).toMatchObject({
    state:'ACTUAL_HP_LOSS',actorId:'B1',gameplayWrites:0,
    naturalEnemyRouteCertified:false
   });
   f.nativeTick++;f.source.events=[];
   expect(w.observe(f)?.state).toBe('ACTUAL_HP_LOSS');
  }
 });
 it('still demands physical post-shield HP, real identity and known weapons',()=>{
  for(const mutate of [
   (f:B367NativeCombatFrame)=>{f.source.events[0]!.weaponId='unregistered-weapon';},
   (f:B367NativeCombatFrame)=>{f.source.events[0]!.actualHpLoss=0;},
   (f:B367NativeCombatFrame)=>{f.source.events[0]!.botId='A1';},
   (f:B367NativeCombatFrame)=>{f.source.events[0]!.hpAfter=100;}
  ]){
   const w=new B367RealCpuCombatTimeline(),f=sample();
   w.observe(f);shot(f,35);mutate(f);
   expect(w.observe(f)).toBeNull();
  }
 });
});


describe('B367 exact 60Hz life witness independent of slow graphics HUD',()=>{
 it('retains real splat then respawn even if no display poll spans 150 native ticks',()=>{
  const a=new B367RealCpuCombatTimeline(),f=sample();
  expect(a.observe(f)).toBeNull();
  shot(f,0);
  expect(a.observe(f)?.state).toBe('LETHAL_HP_ZERO_PENDING_SPLAT');
  f.nativeTick++;
  f.humanDirectSplats=1;f.cpuSplats=1;
  f.cpu[3]!.lifeState='SPLATTED';f.cpu[3]!.hp=0;
  expect(a.observe(f)?.state).toBe('ACTUAL_CPU_SPLAT');
  // No graphics poll; 149 ordinary real native physics observations.
  for(let i=1;i<=149;i++){
   f.nativeTick++;
   expect(a.observe(f)?.state).toBe(i<=120?'ACTUAL_CPU_SPLAT':undefined);
  }
  f.nativeTick++;
  f.cpu[3]!.lifeState='ACTIVE';f.cpu[3]!.hp=100;
  f.cpu[3]!.rejoined=false;
  f.cpuRespawns=1;
  expect(a.observe(f)?.state).toBe('ACTUAL_CPU_RESPAWN');
  expect(a.currentNotice(f.nativeTick,true,false)).toMatchObject({
   state:'ACTUAL_CPU_RESPAWN',actorId:'B1',gameplayWrites:0
  });
  expect(a.currentNotice(f.nativeTick,false,false)).toBeNull();
  expect(a.currentNotice(f.nativeTick,true,true)).toBeNull();
 });
 it('graphics polls do not consume, fabricate or advance physical hit sequences',()=>{
  const a=new B367RealCpuCombatTimeline(),f=sample();
  a.observe(f);
  expect(a.currentNotice(f.nativeTick,true,false)).toBeNull();
  shot(f,55);a.observe(f);
  for(let i=0;i<30;i++){
   expect(a.currentNotice(f.nativeTick,true,false)).toMatchObject({
    state:'ACTUAL_HP_LOSS',actorId:'B1'});
  }
  f.nativeTick+=121;
  expect(a.currentNotice(f.nativeTick,true,false)).toBeNull();
 });
});

describe('Native actor-specific lifecycle and original return boundary',()=>{
 it('cannot certify an already-counted earlier splat of some other CPU',()=>{
  const t=new B367RealCpuCombatTimeline(),f=sample();
  f.humanDirectHits=1;f.humanDirectSplats=1;
  f.cpuSplats=1;f.cpuRespawns=1;
  t.observe(f);shot(f,0);
  expect(t.observe(f)?.state).toBe('LETHAL_HP_ZERO_PENDING_SPLAT');
  f.nativeTick++;f.cpu[3]!.lifeState='SPLATTED';
  // Counters belong to prior independent native splats.
  expect(t.observe(f)?.state).toBe('LETHAL_HP_ZERO_PENDING_SPLAT');
  f.humanDirectSplats++;f.cpuSplats++;
  expect(t.observe(f)?.state).toBe('ACTUAL_CPU_SPLAT');
  f.nativeTick+=150;f.cpu[3]!.hp=100;f.cpu[3]!.lifeState='ACTIVE';
  f.cpu[3]!.rejoined=false;
  expect(t.observe(f)?.state).not.toBe('ACTUAL_CPU_RESPAWN');
  f.nativeTick++;f.cpuRespawns++;
  expect(t.observe(f)?.state).toBe('ACTUAL_CPU_RESPAWN');
 });
 it('requires the real 150-tick CPU countdown and a fresh upper-spawn life',()=>{
  const t=new B367RealCpuCombatTimeline(),f=sample();
  t.observe(f);shot(f,0);t.observe(f);
  f.nativeTick++;f.humanDirectSplats=1;f.cpuSplats=1;
  f.cpu[3]!.lifeState='SPLATTED';f.cpu[3]!.hp=0;
  t.observe(f);
  const splat=f.nativeTick;
  f.nativeTick=splat+149;f.cpuRespawns=1;
  f.cpu[3]!.lifeState='ACTIVE';f.cpu[3]!.hp=100;
  f.cpu[3]!.rejoined=false;
  expect(t.observe(f)?.state).not.toBe('ACTUAL_CPU_RESPAWN');
  f.nativeTick=splat+150;f.cpu[3]!.rejoined=true;
  expect(t.observe(f)?.state).not.toBe('ACTUAL_CPU_RESPAWN');
  f.nativeTick++;f.cpu[3]!.rejoined=false;
  expect(t.observe(f)?.state).toBe('ACTUAL_CPU_RESPAWN');
 });
});


describe('F3D immediate real SOURCE HP-zero splat integration (read-only)',()=>{
 it('recognizes same-native-tick HP-zero only with fresh native splat totals',()=>{
  const timeline=new B367RealCpuCombatTimeline(),frame=sample();
  expect(timeline.observe(frame)).toBeNull();
  shot(frame,0); // a REAL projectile-to-B1 HP event, not a score or warp
  frame.cpu[3]!.lifeState='SPLATTED';
  frame.cpu[3]!.hp=0;
  frame.humanDirectSplats=1;
  frame.cpuSplats=1;
  expect(timeline.observe(frame)).toMatchObject({
   state:'ACTUAL_CPU_SPLAT',actorId:'B1',
   actualNativeTick:frame.nativeTick,
   gameplayWrites:0,officialWinner:'NONE',
   sourceScoreablePromotions:0,naturalEnemyRouteCertified:false
  });
  // Native 2.5s respawn (150 physics ticks) is not a result of the
  // verified splat banner; it requires the actual new CPU source life.
  const splatTick=frame.nativeTick;
  frame.nativeTick=splatTick+149;
  frame.cpu[3]!.lifeState='ACTIVE';
  frame.cpu[3]!.hp=100;
  frame.cpu[3]!.rejoined=false;
  frame.cpuRespawns=1;
  expect(timeline.observe(frame)?.state).not.toBe('ACTUAL_CPU_RESPAWN');
  frame.nativeTick=splatTick+150;
  expect(timeline.observe(frame)).toMatchObject({
   state:'ACTUAL_CPU_RESPAWN',actorId:'B1'
  });
 });
 it('cannot reuse previous native splat totals to fake a same-tick B1 kill',()=>{
  const timeline=new B367RealCpuCombatTimeline(),frame=sample();
  frame.humanDirectHits=1;
  frame.humanDirectSplats=1;
  frame.cpuSplats=1;
  frame.cpuRespawns=1;
  expect(timeline.observe(frame)).toBeNull();
  shot(frame,0);
  frame.cpu[3]!.lifeState='SPLATTED';
  frame.cpu[3]!.hp=0;
  // These existing totals could belong to an older CPU life or actor.
  expect(timeline.observe(frame)?.state)
   .toBe('LETHAL_HP_ZERO_PENDING_SPLAT');
  // Real later physical-native counters and same actor can still
  // independently certify delayed legacy lifecycle.
  frame.nativeTick++;
  frame.humanDirectSplats++;
  frame.cpuSplats++;
  expect(timeline.observe(frame)?.state).toBe('ACTUAL_CPU_SPLAT');
 });
 it('never promotes HP-zero without observed actor splat or both count deltas',()=>{
  const edits=[
   (f:B367NativeCombatFrame)=>{f.cpu[3]!.lifeState='ACTIVE';},
   (f:B367NativeCombatFrame)=>{f.cpu[3]!.hp=1;},
   (f:B367NativeCombatFrame)=>{f.humanDirectSplats=0;},
   (f:B367NativeCombatFrame)=>{f.cpuSplats=0;},
   (f:B367NativeCombatFrame)=>{f.source.events[0]!.nativeFrame=f.nativeTick-1;}
  ];
  for(const [index,edit] of edits.entries()){
   const timeline=new B367RealCpuCombatTimeline(),frame=sample();
   timeline.observe(frame);
   shot(frame,0);frame.cpu[3]!.lifeState='SPLATTED';
   frame.humanDirectSplats=1;frame.cpuSplats=1;
   edit(frame);
   // A fake HP 1 cannot even create a 'HP ZERO pending' notice.
   expect(timeline.observe(frame)?.state).toBe(
    index===1?undefined:'LETHAL_HP_ZERO_PENDING_SPLAT');
  }
 });
 it('rejects reducing cumulative splats within a single physical game',()=>{
  const timeline=new B367RealCpuCombatTimeline(),frame=sample();
  frame.humanDirectHits=1;frame.humanDirectSplats=1;
  frame.cpuSplats=1;
  timeline.observe(frame);
  frame.nativeTick++;frame.humanDirectSplats=0;
  expect(timeline.observe(frame)).toBeNull();
  frame.nativeTick++;frame.humanDirectSplats=1;
  // Once reset, a stale count increment alone cannot create an event.
  expect(timeline.observe(frame)).toBeNull();
 });
});

describe('F4 original physical 12-weapon human CPU lifecycle witness',()=>{
 it('accepts the real HP-loss event for each existing native weapon, but never creates score',()=>{
  expect(WEAPON_ORDER).toHaveLength(12);
  for(const weaponId of WEAPON_ORDER){
   const timeline=new B367RealCpuCombatTimeline();
   const frame=sample();
   timeline.observe(frame);
   shot(frame,55);
   frame.source.events[0]!.weaponId=weaponId;
   expect(timeline.observe(frame)).toMatchObject({
    state:'ACTUAL_HP_LOSS',actorId:'B1',
    certifiedDirectHumanDamage:true,gameplayWrites:0,
    sourceScoreablePromotions:0,officialWinner:'NONE',
    naturalEnemyRouteCertified:false
   });
   expect(timeline.observe(frame)?.state).toBe('ACTUAL_HP_LOSS');
  }
 });
});
