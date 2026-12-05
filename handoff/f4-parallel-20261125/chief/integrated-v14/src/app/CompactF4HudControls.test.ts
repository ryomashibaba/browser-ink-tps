import {describe,expect,it} from 'vitest';
import {f4CompactAction,installCompactF4Hud} from './CompactF4Hud.mjs';
import type {WeaponClass} from '../weapons/WeaponCatalog';

function action(weaponClass:WeaponClass,ink=50, state='READY',dodgeCharges?:number){
 return f4CompactAction({hp:100,ink,inkRelation:'OWN'},
  {probe:false,subCost:30,subUsable:true,
   live:{mode:'HUMAN',canShoot:true,action:state,charge:40,recovery:'HUMAN',weaponClass,dodgeCharges}},null);
}
describe('F4 native equipped controls during combat',()=>{
 it('distinguishes charge, dodge inventory, defense and plain shot',()=>{
  for(const c of ['CHARGER','SPLATLING','STRINGER','SPLATANA'] as const)
   expect(action(c)?.hint).toContain('長押しでチャージ');
  expect(action('DUALIES',50,'READY',1)?.hint).toContain('スライド 残り 1/2');
  expect(action('DUALIES',50,'READY',0)?.hint).toContain('スライド回復待ち');
  expect(action('DUALIES',50,'READY',9)?.hint).not.toContain('スライド');
  expect(action('BRELLA')?.hint).toContain('右クリック長押しで防御');
  expect(action('SHOOTER')?.hint).toContain('左クリック メイン');
 });
 it('reports fractional dry ink for an equipped fixed-cost shot without mislabeling an available shot',()=>{
  const shoot=(ink:number, mainAffordable:boolean|undefined,recovery='LOCKED')=>
   f4CompactAction({hp:100,ink,inkRelation:'OWN'}, {probe:false,subCost:35,subUsable:true,
    live:{mode:'HUMAN',canShoot:true,action:'READY',charge:0,recovery,weaponClass:'SHOOTER',mainAffordable}},null);
  expect(shoot(.32,false)?.status).toBe('インク不足');
  expect(shoot(.32,false)?.hint).toContain('Shift');
  expect(shoot(.32,false)?.hint).not.toContain('左クリック');
  expect(shoot(.56,true)?.hint).toContain('左クリック');
  expect(shoot(.32,undefined)?.hint).toContain('左クリック');
  expect(shoot(0,false)?.status).toBe('インク切れ');
 });
 it('does not advertise a dry Twin Comets shot even in post-roll focus',()=>{
  const focused=(ink:number,mainAffordable:boolean)=>f4CompactAction({hp:100,ink,inkRelation:'OWN'},
   {probe:false,subCost:20,live:{mode:'HUMAN',canShoot:true,action:'POST_ROLL_FOCUS',
    weaponClass:'DUALIES',charge:0,recovery:'LOCKED',mainAffordable}},null);
  expect(focused(.45,false)).toMatchObject({status:'インク不足'});
  expect(focused(.45,false)?.hint).not.toContain('左クリック');
  expect(focused(0,false)).toMatchObject({status:'インク切れ'});
  expect(focused(.72,true)).toMatchObject({status:'スライド後の射撃姿勢',hint:'左クリック 射撃'});
 });
 it('keeps normal weapons unavailable until the actual special recovery gate opens',()=>{
  const frame={hp:100,ink:100,inkRelation:'OWN'};
  const live={mode:'HUMAN' as const,canShoot:true,action:'READY',charge:0,recovery:'HUMAN',
   weaponClass:'SHOOTER' as const};
  const kit={probe:false,subCost:60,subUsable:true,live:{...live,weaponInputLocked:true}};
  expect(f4CompactAction(frame,kit,{active:false})).toEqual({status:'スペシャル終了動作中',hint:'',sub:'F 待機'});
  expect(f4CompactAction(frame,{...kit,live:{...kit.live,weaponInputLocked:false}},{active:false})?.sub).toBe('F 使用可');
  expect(f4CompactAction(frame,kit,{active:true})).toBeNull();
 });
 it('suppresses new shot hints at zero and unconfirmed ink, not paid active action',()=>{
  expect(action('CHARGER',0)?.status).toBe('インク切れ');
  expect(action('CHARGER',NaN)).toEqual({status:'インク未確認',hint:'',sub:''});
  expect(action('CHARGER',0)?.hint).not.toContain('発射');
  expect(action('SPLATLING',0,'SPIN_BURST_R1')?.status).toContain('連射中');
  expect(action('CHARGER',0,'CHARGING_BEAM')?.hint).toContain('離して発射');
  expect(action('BRELLA',0,'CANOPY_OPEN')?.status).toBe('防御中');
 });
});

it('renders equipped hints and recovery through the actual compact HUD',()=>{
 const node=()=>({dataset:{},style:{getPropertyValue:()=>''},children:[] as object[],
  hidden:false,textContent:'',setAttribute(){},append(..._children:object[]){},remove(){},
  classList:{add(){}},querySelector:()=>node()});
 const values=Object.fromEntries(['clock','scoreLabel','weapon','special','specialStatus','controls','hp','ink','sub','notice']
  .map(v=>[v,{...node(),dataset:{v}}]));
 const controls=values.controls;
 if(!controls)throw new Error('fixture needs the compact controls region');
 const bars=['hp','ink','specialPercent'].map(bar=>({...node(),dataset:{bar}}));
 const section={...node(),querySelectorAll:(s:string)=>s==='[data-v]'?Object.values(values):bars};
 const root={...node(),ownerDocument:{createElement:(s:string)=>s==='section'?section:node(),head:node()}};
 const live={mode:'HUMAN' as const,canShoot:true,action:'READY',charge:0,recovery:'HUMAN',
  weaponClass:'CHARGER' as const,weaponInputLocked:false};
 const hud=installCompactF4Hud({root,renderNativeCombat(){}} as never,
  {visible:()=>true,readKit:()=>({weapon:'Rail',sub:'Bomb',subCost:70,subUsable:true,
   special:'Vac',controls:'',live}),readSpecial:()=>null});
 const frame={hp:100,ink:100,inkRelation:'OWN',matchState:'PLAYING',paused:false,stopReason:null,remainingSeconds:110};
 hud.renderNativeCombat(frame as never);
 expect(controls.textContent).toMatch(/長押しでチャージ.*離して発射/);
 live.weaponInputLocked=true;
 hud.renderNativeCombat(frame as never);
 expect(controls.textContent).toBe('スペシャル終了動作中');
 expect(values.sub?.textContent).toContain('F 待機');
 live.weaponInputLocked=false;
 hud.renderNativeCombat({...frame,ink:0} as never);
 expect(controls.textContent).toMatch(/インク切れ.*自チーム/);
 expect(controls.textContent).not.toMatch(/左クリック|右クリック/);
 hud.renderNativeCombat({...frame,paused:true} as never);
 expect(section.hidden).toBe(true);
});

it('shows Rotor windup, usable rings and full charge as distinct live controls',()=>{
 const frame={hp:100,ink:80};
 const view=(heldChargeStage:'WINDUP'|'PARTIAL'|'FIRST'|'FULL'|null,charge:number,chargeReleasePending=false)=>
  f4CompactAction(frame,{live:{mode:'HUMAN',canShoot:true,action:'SPIN_CHARGE_R1',
   weaponClass:'SPLATLING',recovery:'LOCKED',heldChargeStage,charge,chargeReleasePending}},null);
 expect(view('WINDUP',5)?.hint).toBe('発射できるまで長押し');
 expect(view('PARTIAL',45)?.hint).toBe('左クリックを離して発射');
 expect(view('FIRST',99.67)?.status).toBe('第1段階チャージ 99%');
 expect(view('FULL',100)?.status).toBe('フルチャージ');
 expect(view(null,1,true)).toMatchObject({status:'発射準備中',hint:''});
});
