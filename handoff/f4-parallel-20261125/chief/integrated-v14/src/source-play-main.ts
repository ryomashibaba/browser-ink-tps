import {readSourceCameraPreferences,writeSourceCameraPreferences,
 type SourceCameraPreferences} from './camera/SourceCameraPreferences';
import {sourcePlayWeaponModeDestinations,sourcePlayReadWeaponSelection,
 sourcePlayStoreWeaponSelection} from './app/SourcePlayPortal';
import {WEAPON_ORDER,WEAPON_PROFILES,DEFAULT_WEAPON_ID,
 type WeaponId} from './weapons/WeaponCatalog';
const circuit=document.querySelector<HTMLAnchorElement>('#play-circuit');
const combat=document.querySelector<HTMLAnchorElement>('#play-combat');
const coop=document.querySelector<HTMLAnchorElement>('#play-coop');
const front=document.querySelector<HTMLAnchorElement>('#play-combat-frontline');
const status=document.querySelector<HTMLElement>('#portal-status');
const weaponChoice=document.querySelector<HTMLSelectElement>('#source-weapon-preselect');
if(!circuit||!combat||!coop||!front||!status||!weaponChoice)
 throw Error('T21_SOURCE_PORTAL_REQUIRED_UI_MISSING');
try{
 // Actual SOURCE modes are derived from the canonical source-only portal.
 // Use only the 12 real B378/B389 native weapons. The existing SOURCE
 // READY selector remains available; this is a one-click preselection.
 // Never inherit user-supplied QA, scoring or production URL flags.
 weaponChoice.replaceChildren();
 for(const id of WEAPON_ORDER){
  const option=document.createElement('option');
  option.value=id;
  const profile=WEAPON_PROFILES[id];
  option.textContent=profile.classLabel+' · '+profile.displayName;
  weaponChoice.appendChild(option);
 }
 const updateStartWeapon=()=>{
  const choice=WEAPON_ORDER.includes(weaponChoice.value as WeaponId)?
   weaponChoice.value as WeaponId:DEFAULT_WEAPON_ID;
  weaponChoice.value=choice;
  const all=sourcePlayWeaponModeDestinations(
   window.location.href,choice);
  for(const [link,href] of [
   [circuit,all.circuit],[combat,all.combat],
   [coop,all.coop],[front,all.frontline]
  ] as const){
   link.href=href;
   link.dataset.t21SourceInitialWeapon=choice;
   link.dataset.t21SourceWeaponScoreable='0';
  }
 };
 // Persist only a player-chosen safe 12-weapon SOURCE loadout.
 // Unknown/blocked storage cannot introduce unapproved weapon IDs.
 const restoreStartWeapon=()=>{
  const current=WEAPON_ORDER.includes(weaponChoice.value as WeaponId)?
   weaponChoice.value as WeaponId:DEFAULT_WEAPON_ID;
  let storage:Storage|null=null;
  try{storage=window.localStorage;}catch{/* Private browser storage can be blocked. */}
  weaponChoice.value=sourcePlayReadWeaponSelection(storage,current);
  updateStartWeapon();
 };
 restoreStartWeapon();
 // Back can restore this document without executing the module. Replay on
 // the game page may have persisted a different weapon since this was cached.
 window.addEventListener('pageshow',event=>{
  if(event.persisted)restoreStartWeapon();
 });
 weaponChoice.addEventListener('change',()=>{
  updateStartWeapon();
  try{sourcePlayStoreWeaponSelection(window.localStorage,weaponChoice.value);}
  catch{/* Still applies to the next game without persistence. */}
 });
 circuit.dataset.sourceAuthority='25/17/26/0';
 combat.dataset.sourceAuthority='25/17/26/0';
 coop.dataset.sourceAuthority='25/17/26/0';
 front.dataset.sourceAuthority='25/17/26/0';
 circuit.dataset.officialWinner='NONE';
 combat.dataset.officialWinner='NONE';
 coop.dataset.officialWinner='NONE';
 front.dataset.officialWinner='NONE';
 front.dataset.originalOpponentRouteCertified='false';
 circuit.dataset.productionAuthorized='false';
 combat.dataset.productionAuthorized='false';
 coop.dataset.productionAuthorized='false';
 front.dataset.productionAuthorized='false';
 status.dataset.t21PortalReady='SOURCE_ONLY';
}catch(error){
 circuit.removeAttribute('href');combat.removeAttribute('href');
 coop.removeAttribute('href');front.removeAttribute('href');
 status.textContent='Safe SOURCE launch URL unavailable. / 安全なSOURCE起動URLを確認できません。';
 status.dataset.t21PortalReady='HOLD';
 console.error(error);
}

/** Real SOURCE-only pre-match camera controls. Uses the same bounded local
 * preference contract loaded by ThirdPersonCamera at the next game boot.
 * Never touches simulation, actor movement, scoring, production or URL flags.
 */
const cameraSensitivity=document.querySelector<HTMLSelectElement>('#source-camera-sensitivity');
const cameraInvert=document.querySelector<HTMLInputElement>('#source-camera-invert');
const cameraShoulder=document.querySelector<HTMLSelectElement>('#source-camera-shoulder');
const cameraReset=document.querySelector<HTMLButtonElement>('#source-camera-reset');
const cameraNotice=document.querySelector<HTMLElement>('#source-camera-message');
if(!cameraSensitivity||!cameraInvert||!cameraShoulder||!cameraReset||!cameraNotice)
 throw Error('T21_SOURCE_CAMERA_SETUP_REQUIRED_UI_MISSING');
const cameraDefaults:SourceCameraPreferences={
 version:1,sensitivity:1,invertY:false,shoulder:'RIGHT'
};
let cameraStore:Storage|null=null;
try{cameraStore=window.localStorage;}catch{/* Private storage can be blocked. */}
let cameraSaved=cameraStore?readSourceCameraPreferences(cameraStore):null;
const showCamera=(p:SourceCameraPreferences)=>{
 cameraSensitivity.value=String(p.sensitivity);
 cameraInvert.checked=p.invertY;
 cameraShoulder.value=p.shoulder;
};
showCamera(cameraSaved??cameraDefaults);
const saveCamera=()=>{
 const candidate:SourceCameraPreferences={
  version:1,sensitivity:Number(cameraSensitivity.value),
  invertY:cameraInvert.checked,
  shoulder:cameraShoulder.value as SourceCameraPreferences['shoulder']
 };
 if(cameraStore&&writeSourceCameraPreferences(cameraStore,candidate)){
  cameraSaved=candidate;
  cameraNotice.textContent='Camera settings saved in this browser for the next SOURCE round. / カメラ設定をこのブラウザに保存しました。次のSOURCE試合で適用されます。';
 }else{
  showCamera(cameraSaved??cameraDefaults);
  cameraNotice.textContent='Could not save settings; use [ / ], I and Q during play. / ブラウザに保存できません。ゲーム中の [ / ]、I、Q キーで調整してください。';
 }
};
cameraSensitivity.addEventListener('change',saveCamera);
cameraInvert.addEventListener('change',saveCamera);
cameraShoulder.addEventListener('change',saveCamera);
cameraReset.addEventListener('click',()=>{showCamera(cameraDefaults);saveCamera();});
