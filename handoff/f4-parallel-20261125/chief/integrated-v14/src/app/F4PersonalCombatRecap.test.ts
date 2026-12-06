import {describe,expect,it} from 'vitest';
import {f4CombatRosterRows,f4PersonalCombatRecap} from './F4MatchFlowExtras.mjs';
const roster=(team:'A'|'B')=>[team==='A'?'human':'A0','A1','A2','A3',team==='B'?'human':'B0','B1','B2','B3'].map((id,i)=>({
 id,team:i<4?'A':'B',weapon:'pulse-sprayer',
 kills:id==='human'?1:0,main:0,sub:id==='human'?1:0,special:0,
 deaths:id==='A1'||id==='human'?1:0,voidDeaths:id==='human'?1:0,unknownDeaths:0
}));
describe('final personal recap from the validated 4v4 ledger',()=>{
 it.each(['A','B'] as const)('uses assigned side %s and counts credited splats and actual deaths',team=>{
  const rows=f4CombatRosterRows(roster(team));
  expect(f4PersonalCombatRecap(rows.find(r=>r.id==='human'),2)).toEqual({team,kills:1,deaths:1,directHits:2});
 });
 it('does not turn missing or invalid physical-hit evidence into zero',()=>{
  const player=f4CombatRosterRows(roster('A')).find(r=>r.id==='human');
  expect(f4PersonalCombatRecap(player)?.directHits).toBeNull();
  expect(f4PersonalCombatRecap(player,-1)?.directHits).toBeNull();
  expect(f4PersonalCombatRecap(player,0)?.directHits).toBe(0);
 });
 it('does not present a personal recap when the final combat ledger is inconsistent',()=>{
  const invalid=roster('A');invalid[1]!.deaths=0;
  expect(f4PersonalCombatRecap(f4CombatRosterRows(invalid).find(r=>r.id==='human'),1)).toBeNull();
  expect(f4PersonalCombatRecap(f4CombatRosterRows(roster('A'))[1],1)).toBeNull();
 });
});
