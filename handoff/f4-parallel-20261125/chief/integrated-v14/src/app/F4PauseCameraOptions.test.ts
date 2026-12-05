import {expect,it,vi} from 'vitest';
import type {SourceCameraPreferences} from '../camera/SourceCameraPreferences';
import {createF4PauseCameraOptions} from './F4PauseCameraOptions';

class FakeElement{
 style={cssText:''};textContent='';value='';checked=false;open=false;hidden=false;
 children:FakeElement[]=[];listeners=new Map<string,()=>void>();attrs=new Map<string,string>();
 constructor(readonly tag:string){}
 append(...nodes:FakeElement[]){this.children.push(...nodes);}
 addEventListener(type:string,listener:()=>void){this.listeners.set(type,listener);}
 setAttribute(name:string,value:string){this.attrs.set(name,value);}
}

it('syncs READY or pause without requesting lock and ignores obsolete edits after resume',()=>{
 const doc={createElement:(tag:string)=>new FakeElement(tag)} as unknown as Document;
 let editable=true;
 let value:SourceCameraPreferences={version:1,sensitivity:1.25,invertY:true,shoulder:'LEFT'};
 const camera={f4PauseViewOptions:()=>value,applyF4PausedViewOptions:vi.fn((next:SourceCameraPreferences)=>{
  value=next;return true;
 })};
 const {root,sync}=createF4PauseCameraOptions(doc,camera,()=>editable);
 const fake=root as unknown as FakeElement;
 const controls=fake.children[1]!;
 const sensitivity=controls.children[0]!.children[0]!;
 const invert=controls.children[1]!.children[0]!;
 const shoulder=controls.children[2]!.children[0]!;
 const reset=controls.children[3]!,status=controls.children[4]!;
 expect(status.attrs.get('role')).toBe('status');
 sync();
 expect(sensitivity.value).toBe('1.25');
 expect(invert.checked).toBe(true);
 expect(shoulder.value).toBe('LEFT');
 expect(camera.applyF4PausedViewOptions).not.toHaveBeenCalled();
 sensitivity.value='.75';
 sensitivity.listeners.get('change')!();
 expect(camera.applyF4PausedViewOptions).toHaveBeenLastCalledWith({
  version:1,sensitivity:.75,invertY:true,shoulder:'LEFT'
 });
 editable=false;fake.open=true;sync();
 expect(fake.hidden).toBe(true);expect(fake.open).toBe(false);
 reset.listeners.get('click')!();
 expect(camera.applyF4PausedViewOptions).toHaveBeenCalledTimes(1);
 editable=true;sync();reset.listeners.get('click')!();
 expect(camera.applyF4PausedViewOptions).toHaveBeenLastCalledWith({
  version:1,sensitivity:1,invertY:false,shoulder:'RIGHT'
 });
 expect(sensitivity.value).toBe('1');expect(shoulder.value).toBe('RIGHT');
});
