import type {SourceCameraPreferences} from '../camera/SourceCameraPreferences';

type CameraOptionsSource={
 f4PauseViewOptions():SourceCameraPreferences|null;
 applyF4PausedViewOptions(value:SourceCameraPreferences):boolean;
};

/** The paused/ready screen remains the owner of visibility and round state.
 * This control only changes the existing browser-local view preferences. */
export function createF4PauseCameraOptions(owner:Document,camera:CameraOptionsSource,
 canEdit:()=>boolean){
 const root=owner.createElement('details');
 root.id='t21-f4-pause-camera-options';
 root.style.cssText='margin:8px 0;text-align:left;pointer-events:auto;max-height:38vh;overflow:auto';
 const heading=owner.createElement('summary');
 heading.textContent='Camera / カメラ設定';
 heading.style.cssText='cursor:pointer;color:#bdfff0;font-weight:750';
 const group=owner.createElement('div');
 group.style.cssText='display:grid;gap:6px;padding:8px;background:#092d3c;border-radius:8px';
 const label=(name:string,control:HTMLElement)=>{
  const l=owner.createElement('label');l.textContent=name+' ';l.append(control);return l;
 };
 const selection=(items:readonly (readonly [string,string])[])=>{
  const ctrl=owner.createElement('select');ctrl.style.cssText='max-width:100%;text-align:left';
  for(const [value,title] of items){const op=owner.createElement('option');op.value=value;op.textContent=title;ctrl.append(op);}
  return ctrl;
 };
 const sensitivity=selection([.5,.75,1,1.25,1.5,1.75].map(value=>[String(value),value.toFixed(2)+'x']));
 const invert=owner.createElement('input');invert.type='checkbox';
 const shoulder=selection([['RIGHT','右 / Right'],['LEFT','左 / Left']]);
 const reset=owner.createElement('button');reset.type='button';reset.textContent='カメラ設定を初期値に戻す';
 const status=owner.createElement('span');status.setAttribute('role','status');
 group.append(label('マウス感度',sensitivity),label('上下反転',invert),
  label('カメラの肩',shoulder),reset,status);
 root.append(heading,group);
 const sync=()=>{
  const active=canEdit(), value=camera.f4PauseViewOptions();
  root.hidden=!active||!value;
  if(root.hidden){
   root.open=false;status.textContent='';
  }
  if(!value)return;
  if(sensitivity.value!==String(value.sensitivity))sensitivity.value=String(value.sensitivity);
  if(invert.checked!==value.invertY)invert.checked=value.invertY;
  if(shoulder.value!==value.shoulder)shoulder.value=value.shoulder;
 };
 function change(value:SourceCameraPreferences){
  const accepted=canEdit()&&camera.applyF4PausedViewOptions(value);
  sync();
  status.textContent=accepted?'設定を適用しました。試合は再開ボタンで続行できます。':'現在は変更できません。';
 }
 const edit=()=>change({version:1,sensitivity:Number(sensitivity.value),
  invertY:invert.checked,shoulder:shoulder.value as SourceCameraPreferences['shoulder']});
 for(const c of [sensitivity,invert,shoulder])c.addEventListener('change',edit);
 reset.addEventListener('click',()=>change({version:1,sensitivity:1,invertY:false,shoulder:'RIGHT'}));
 root.addEventListener('toggle',()=>{if(root.open)sync();});
 return {root,sync};
}
