import {expect,it,vi} from 'vitest';
import {F4MatchCombatLedger} from '../combat/F4MatchCombatLedger.mjs';
import {f4RespawnNotice} from './CompactF4Hud.mjs';
import {f4HumanDeathRecap} from './F4DeathRecap';

const roster=[{id:'human',team:'A',weapon:'twin-comets'},
              {id:'B2',team:'B',weapon:'pulse-sprayer'}] as const;
it('reports the exact life and the actual special, not the killer loadout',()=>{
 const ledger=new F4MatchCombatLedger();
 expect(ledger.record(roster,'human','1','B2',{kind:'special',id:'waveBreaker'})).toBe(true);
 expect(ledger.record(roster,'human','1',undefined)).toBe(false);
 const read=()=>f4HumanDeathRecap(ledger.deathFor('human','1'));
 expect(f4RespawnNotice({respawn:'2.5',danger:''},read)).toBe('復活まで 2.5秒 · CPU B2（ホップソナー）に倒された');
 const clone=ledger.deathFor('human','1');
 if(clone?.attack) clone.attack.id='invalid';
 expect(read()).toContain('ホップソナー');
 expect(f4HumanDeathRecap(ledger.deathFor('human','2'))).toBeNull();
 ledger.reset();
 expect(read()).toBeNull();
});
it('distinguishes void and records without a cause; hides recap when alive',()=>{
 const ledger=new F4MatchCombatLedger();
 ledger.record(roster,'human','3','B2',{kind:'main',id:'pulse-sprayer'},'VOID');
 ledger.record(roster,'human','4',undefined);
 ledger.record(roster,'human','5','B2',{kind:'sub',id:'pulse-bomb'});
 const read=vi.fn(()=>f4HumanDeathRecap(ledger.deathFor('human','3')));
 expect(f4RespawnNotice({respawn:null,danger:'注意'},read)).toBe('注意');
 expect(read).not.toHaveBeenCalled();
 expect(f4RespawnNotice({respawn:'0.9',danger:''},read)).toBe('復活まで 0.9秒 · 場外に落下');
 expect(f4HumanDeathRecap(ledger.deathFor('human','4'))).toBeNull();
 expect(f4HumanDeathRecap(ledger.deathFor('human','5'))).toContain('（');
});
