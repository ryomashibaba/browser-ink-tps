// Actual match presentation only; never controls HP, respawn, paint or winner.
const validAttack=a=>a&&['main','sub','special'].includes(a.kind)&&typeof a.id==='string'&&a.id.length>0;
export class F4MatchCombatLedger {
  #events=new Map();
  #kills=new Map();
  reset(){this.#events.clear();this.#kills.clear();}
  killsFor(actor){return this.#kills.get(actor)??0;}
  deathFor(victim,life){
    const event=this.#events.get(JSON.stringify([victim,life]));
    return event?{...event,attack:event.attack?{...event.attack}:null}:null;
  }
  record(roster,victim,life,source,attack,reason='UNATTRIBUTED'){
    const target=roster.find(a=>a.id===victim);
    if(!target||typeof life!=='string'||!life)return false;
    const key=JSON.stringify([victim,life]);
    if(this.#events.has(key))return false;
    const attacker=roster.find(a=>a.id===source);
    const attributed=reason!=='VOID'&&attacker&&attacker.id!==victim&&
      attacker.team!==target.team&&validAttack(attack);
    this.#events.set(key,{victim,life,source:attributed?attacker.id:null,
      attack:attributed?{kind:attack.kind,id:attack.id}:null,
      reason:attributed?'COMBAT':reason==='VOID'?'VOID':'UNATTRIBUTED'});
    if(attributed)this.#kills.set(attacker.id,this.killsFor(attacker.id)+1);
    return true;
  }
  summary(roster){
    const rows=roster.map(a=>({...a,kills:0,deaths:0,main:0,sub:0,special:0,voidDeaths:0,unknownDeaths:0,byWeapon:[]}));
    const byId=new Map(rows.map(a=>[a.id,a]));
    for(const e of this.#events.values()){
      const target=byId.get(e.victim);
      if(target){target.deaths++;if(e.reason==='VOID')target.voidDeaths++;
        else if(e.reason==='UNATTRIBUTED')target.unknownDeaths++;}
      const actor=byId.get(e.source);
      if(actor&&e.attack){actor.kills++;actor[e.attack.kind]++;
        let weapon=actor.byWeapon.find(w=>w.kind===e.attack.kind&&w.id===e.attack.id);
        if(!weapon){weapon={...e.attack,count:0};actor.byWeapon.push(weapon);}
        weapon.count++;
      }
    }
    return rows;
  }
}
