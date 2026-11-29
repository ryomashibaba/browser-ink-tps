import {describe,expect,it} from 'vitest';
import {b211RealNativeRoster,type B211NativeInput} from './B211NativeBattleRoster';
import {b286CompactNativeRoster,b286FrontlinePlayerRosterDetail,
 b482NativeFrontlineTeamPlacement}
 from './B286SourceCompactTeam';
import {sourcePlayFrontlineResearchUrl,sourcePlayPortalDestinations}
 from './SourcePlayPortal';

function input():B211NativeInput{
 return {
  selected:true,tick:0,stage:[25,17,26,0],matchState:'STAGING',
  paused:true,stopReason:null,humanHp:100,
  humanDirectHits:0,humanDirectSplats:0,cpuSplats:0,cpuRespawns:0,
  cpu:['A1','A2','A3','B1','B2','B3','B4'].map(id=>({
   id,mobilityState:'GROUND',rejoined:false,
   lifeState:'ACTIVE' as const,hp:100,physicalFoot:[0,7.5,id[0]==='A'?40:-40]
  }))
 };
}
describe('B482 player 7CPU status does not cover the B441 frontier',()=>{
 const base='https://example.org/browser-ink-tps/play-source.html';
 it('moves all actual B441 SOURCE combat routes to upper left',()=>{
  const front=new URL(sourcePlayFrontlineResearchUrl(base));
  expect(b482NativeFrontlineTeamPlacement(front.searchParams)).toBe('TOP_LEFT');
  const a3=new URLSearchParams(
   't21Play=preview&t21QaDrive=source&t21W10B183=firstDropPlay&'+
   't21W10B192=humanCombat&t21W10B203=fullRound&'+
   't21W10B441=sourceFrontline&t21W10B448=realA3Front');
  expect(b482NativeFrontlineTeamPlacement(a3)).toBe('TOP_LEFT');
  const other=sourcePlayPortalDestinations(base);
  for(const url of Object.values(other))
   expect(b482NativeFrontlineTeamPlacement(new URL(url).searchParams))
    .toBe('BOTTOM_RIGHT');
 });
 it('cannot reveal this positioning for production, coerced QA or co-op',()=>{
  const q=new URL(sourcePlayFrontlineResearchUrl(base)).searchParams;
  for(const [k,v] of [
   ['t21Play','production'],['t21QaInput','deterministic'],
   ['t21QaDrive','bad'],['t21W10B441','off'],
   ['t21W10B203','off'],['t21W10B192','off'],
   ['t21W10B193','allyCoop'],['t21W10B384','loadoutCircuit']
  ] as const){
   const s=new URLSearchParams(q);s.set(k,v);
   expect(b482NativeFrontlineTeamPlacement(s)).toBe('BOTTOM_RIGHT');
  }
 });
});
describe('B286 source team compact HUD, native read-only roster',()=>{
 it('reports real no-rejoin READY condition instead of invented 4v4',()=>{
  const v=b286CompactNativeRoster(b211RealNativeRoster(input()));
  expect(v).toMatchObject({
   tick:0,allyActive:0,enemyActive:0,notJoined:7,phase:'PAUSED',
   sourceScoreable:0,officialWinner:'NONE',
   originalCrossTeamEncounterCertified:false,gameplayWrites:0,
   actorsRelocated:0
  });
  expect(v?.detail).toContain('REJOINING 7/7');
 });
 it('reports genuine ally/enemy status and independently observed splats',()=>{
  const d=input();d.tick=190;d.matchState='PLAYING';d.paused=false;
  d.cpu=d.cpu.map((x,i)=>({...x,rejoined:true,
   lifeState:i===5?'SPLATTED' as const:'ACTIVE' as const,
   hp:i===5?0:100}));
  d.cpuRespawns=2;
  const result=b286CompactNativeRoster(b211RealNativeRoster(d));
  expect(result).toMatchObject({allyActive:3,enemyActive:3,
   splatted:1,notJoined:0,phase:'PLAYING'});
  expect(result?.detail).toContain('REAL SPLATS 1');
  expect(result?.counts).toBe('ALLIES 3/3  ·  OPPONENTS 3/4');
 });
 it('fails closed without validated B211 model or source authority',()=>{
  expect(b286CompactNativeRoster(null)).toBeNull();
  const d=input();d.stage=[25,17,26,1];
  expect(b286CompactNativeRoster(b211RealNativeRoster(d))).toBeNull();
  d.stage=[25,17,26,0];d.cpu=d.cpu.slice(0,6);
  expect(b286CompactNativeRoster(b211RealNativeRoster(d))).toBeNull();
  const v=b211RealNativeRoster(input())!;
  expect(b286CompactNativeRoster({...v,officialWinner:'TEAM_A'} as unknown as typeof v)).toBeNull();
  expect(b286CompactNativeRoster({...v,rows:[...v.rows].reverse()})).toBeNull();
 });
});

describe('Issue #17 lot4: ACTIVE 7CPU does not certify natural 4v4 encounter',()=>{
 it('clarifies only 7/7 actual native PLAYING life, not real path/HP hits',()=>{
  const d=input();d.tick=720;d.matchState='PLAYING';d.paused=false;
  d.cpu=d.cpu.map(c=>({...c,rejoined:true}));
  const actual=b286CompactNativeRoster(b211RealNativeRoster(d));
  expect(actual).not.toBeNull();
  expect(actual).toMatchObject({allyActive:3,enemyActive:4,notJoined:0,
   splatted:0,sourceScoreable:0,officialWinner:'NONE'});
  expect(b286FrontlinePlayerRosterDetail(actual,true))
   .toBe('CPU ACTIVE · ROUTE / CONTACT NOT VERIFIED');
  expect(b286FrontlinePlayerRosterDetail(actual,false)).toBe(actual?.detail);
  expect(b286FrontlinePlayerRosterDetail(null,true)).toBeNull();
 });
 it('does not hide original real splat/respawn and staging/rejoin notices',()=>{
  const d=input();const ready=b286CompactNativeRoster(b211RealNativeRoster(d));
  expect(b286FrontlinePlayerRosterDetail(ready,true)).toBe(ready?.detail);
  d.tick=190;d.paused=false;d.matchState='PLAYING';
  d.cpu=d.cpu.map((x,i)=>({...x,rejoined:true,
   lifeState:i===5?'SPLATTED' as const:'ACTIVE' as const,
   hp:i===5?0:100}));
  const splat=b286CompactNativeRoster(b211RealNativeRoster(d));
  expect(splat?.detail).toContain('REAL SPLATS 1');
  expect(b286FrontlinePlayerRosterDetail(splat,true)).toBe(splat?.detail);
  d.cpu=d.cpu.map((x,i)=>i===5?{...x,lifeState:'ACTIVE' as const,
   hp:100,rejoined:false}:x);
  const rejoin=b286CompactNativeRoster(b211RealNativeRoster(d));
  expect(rejoin?.detail).toContain('REJOINING');
  expect(b286FrontlinePlayerRosterDetail(rejoin,true)).toBe(rejoin?.detail);
 });
});
