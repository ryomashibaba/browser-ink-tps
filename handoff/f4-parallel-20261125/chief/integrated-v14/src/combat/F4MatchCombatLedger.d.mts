export type F4Attack={kind:'main'|'sub'|'special';id:string};
export type F4Death={victim:string;life:string;source:string|null;attack:F4Attack|null;reason:'COMBAT'|'VOID'|'UNATTRIBUTED'};
export type F4CombatActor={id:string;team:'A'|'B';weapon:string};
export type F4CombatRow=F4CombatActor&{kills:number;deaths:number;main:number;sub:number;special:number;voidDeaths:number;unknownDeaths:number;byWeapon:(F4Attack&{count:number})[]};
export class F4MatchCombatLedger {
  reset():void;
  killsFor(actor:string):number;
  deathFor(victim:string,life:string):F4Death|null;
  record(roster:readonly F4CombatActor[],victim:string,life:string,source:string|null|undefined,attack?:F4Attack,reason?:'UNATTRIBUTED'|'VOID'):boolean;
  summary(roster:readonly F4CombatActor[]):F4CombatRow[];
}
