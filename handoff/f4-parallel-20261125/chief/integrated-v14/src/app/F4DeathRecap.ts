// Player presentation from the actual per-life match ledger; no gameplay authority.
import type {F4Death} from '../combat/F4MatchCombatLedger.mjs';
import {WEAPON_ORDER,weaponProfile,type WeaponId} from '../weapons/WeaponCatalog';
import {SUB_WEAPONS,subWeaponProfile,type SubWeaponId} from '../weapons/WeaponKitCatalog';
import {f4SpecialNameById} from '../special/F4SpecialNames';

export function f4HumanDeathRecap(death:F4Death|null):string|null{
 if(!death||death.victim!=='human')return null;
 if(death.reason==='VOID')return '場外に落下';
 if(death.reason!=='COMBAT'||!death.source||!/^([AB][1-4])$/.test(death.source)||!death.attack)return null;
 const {kind,id}=death.attack;
 const name=kind==='special'?f4SpecialNameById(id):
  kind==='sub'&&Object.hasOwn(SUB_WEAPONS,id)?subWeaponProfile(id as SubWeaponId).displayName:
  kind==='main'&&WEAPON_ORDER.includes(id as WeaponId)?weaponProfile(id as WeaponId,true).displayName:null;
 return 'CPU '+death.source+(name?'（'+name+'）':'')+'に倒された';
}
