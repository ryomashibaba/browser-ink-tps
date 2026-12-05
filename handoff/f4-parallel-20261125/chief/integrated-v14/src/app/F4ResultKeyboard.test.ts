import { describe, expect, it, vi } from 'vitest';
import { installF4ResultKeyboard, jumpToF4ReplayKit, renderF4ReplayLoadout } from './F4MatchFlowExtras.mjs';

const frame = { playerView:true, matchState:'TIME_UP', paused:true, stopped:false } as const;
function setup() {
  let active: object | null;
  let listener: ((event: KeyboardEvent)=>void)|undefined;
  const mk=(tabIndex=0,{disabled=false,hidden=false,css=false}={})=>{
    const n={tabIndex,isConnected:true,focus:vi.fn(()=>{active=n}),
      getClientRects:()=>css?[]:[{}],matches:()=>disabled,closest:()=>hidden?{}:null};
    return n;
  };
  const previous=mk(), start=mk(0), menu=mk(), replay=mk(), disabled=mk(0,{disabled:true});
  const nodes=[start,disabled,mk(-1),mk(0,{hidden:true}),mk(0,{css:true}),replay,menu];
  const doc={
    pointerLockElement:null as object|null, body:{},
    get activeElement(){return active},
    addEventListener:vi.fn((_k,fn)=>{listener=fn}),
    removeEventListener:vi.fn(()=>{listener=undefined}),
  };
  const finish={
    ownerDocument:doc,hidden:false,style:{display:'block'},dataset:{t21B59State:'FINISHED'},
    querySelector:()=>start,querySelectorAll:()=>nodes,
    contains:(n:typeof start)=>nodes.includes(n),
  };
  const press=(key:string, shiftKey=false, extra:Partial<KeyboardEvent>={})=>{
    const preventDefault=vi.fn();
    listener?.({key,shiftKey,preventDefault,...extra} as unknown as KeyboardEvent);
    return preventDefault;
  };
  active=previous;
  return {doc,finish,previous,start,replay,menu,press,install:()=>installF4ResultKeyboard(finish as unknown as HTMLElement)};
}
describe('keyboard on the real TIME_UP result overlay',()=>{
 it('hands off once and cycles visible controls without consuming replay keys or ordinary inner Tab',()=>{
  const {doc,previous,start,replay,menu,press,install}=setup();
  const keyboard=install();
  keyboard.render(frame);
  expect(doc.activeElement).toBe(start);
  keyboard.render(frame);
  expect(start.focus).toHaveBeenCalledTimes(1);
  expect(press('Tab',true,{ctrlKey:true})).not.toHaveBeenCalled();
  expect(press('R')).not.toHaveBeenCalled();
  expect(press('Tab')).not.toHaveBeenCalled();
  expect(press('Tab',true)).toHaveBeenCalledOnce();
  expect(doc.activeElement).toBe(menu);
  expect(press('Tab')).toHaveBeenCalledOnce();
  expect(doc.activeElement).toBe(start);
  replay.focus();
  expect(press('Tab')).not.toHaveBeenCalled();
  keyboard.dispose();
  expect(doc.activeElement).toBe(previous);
  expect(doc.removeEventListener).toHaveBeenCalledOnce();
 });
 it('does not focus a non-player, stopped, or locked overlay; closing removes the handler',()=>{
  const {doc,finish,previous,start,press,install}=setup();
  const keyboard=install();
  keyboard.render({...frame,playerView:false});
  keyboard.render({...frame,stopped:true});
  doc.pointerLockElement={};
  keyboard.render(frame);
  expect(start.focus).not.toHaveBeenCalled();
  doc.pointerLockElement=null;
  keyboard.render(frame);
  finish.hidden=true;
  expect(press('Tab',true)).not.toHaveBeenCalled();
  keyboard.render(frame);
  expect(doc.activeElement).toBe(previous);
  expect(doc.removeEventListener).toHaveBeenCalledOnce();
 });
});

describe('alternate loadout shortcut from the fixed result footer',()=>{
 it('focuses the usable next-round kit and reveals it without triggering replay',()=>{
  const scrollIntoView=vi.fn(),focus=vi.fn();
  const section={hidden:false} as unknown as HTMLElement;
  const select={disabled:false,isConnected:true,focus,scrollIntoView} as unknown as HTMLSelectElement;
  expect(jumpToF4ReplayKit(section,select)).toBe(true);
  expect(focus).toHaveBeenCalledExactlyOnceWith({preventScroll:true});
  expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({block:'center',inline:'nearest'});
  select.disabled=true;
  expect(jumpToF4ReplayKit(section,select)).toBe(false);
  select.disabled=false;section.hidden=true;
  expect(jumpToF4ReplayKit(section,select)).toBe(false);
  section.hidden=false;
  expect(jumpToF4ReplayKit(section,{...select,isConnected:false} as HTMLSelectElement)).toBe(false);
  expect(focus).toHaveBeenCalledTimes(1);
  expect(scrollIntoView).toHaveBeenCalledTimes(1);
 });
});

describe('alternate replay shows the actual next loadout before navigation',()=>{
 const kits={
  'pulse-sprayer':{weapon:'Pulse Sprayer',classLabel:'Shooter',sub:'Splat Bomb',subCost:70,special:'Tacticooler'},
  'ink-saber':{weapon:'Ink Saber',classLabel:'Splatana',sub:'Burst Bomb',subCost:40,special:'Zipcaster'}
 };
 function setupPreview(){
  const status={hidden:false,textContent:'old text'};
  const read=vi.fn((id:string):(typeof kits)[keyof typeof kits]|null=>kits[id as keyof typeof kits]??null);
  return {status,read,render:(selected:string,current:string,visible=true)=>
   renderF4ReplayLoadout(status as HTMLElement,visible,new Set(Object.keys(kits)),current,selected,read)};
 }
 it('updates the proposed kit and distinguishes the current loadout without starting anything',()=>{
  const {status,read,render}=setupPreview();
  render('pulse-sprayer','pulse-sprayer');
  expect(status).toMatchObject({hidden:false,textContent:'今回と同じブキ：Shooter · Pulse Sprayer。サブ · Splat Bomb / インク 70%。スペシャル · Tacticooler'});
  render('ink-saber','pulse-sprayer');
  expect(status).toMatchObject({hidden:false,textContent:'次のブキ：Splatana · Ink Saber。サブ · Burst Bomb / インク 40%。スペシャル · Zipcaster'});
  expect(read.mock.calls).toEqual([['pulse-sprayer'],['ink-saber']]);
 });
 it('clears stale details off the real result and never looks up a forged or unavailable selection',()=>{
  const {status,read,render}=setupPreview();
  render('ink-saber','pulse-sprayer');
  render('ink-saber','pulse-sprayer',false);
  expect(status).toMatchObject({hidden:true,textContent:''});
  render('__proto__','pulse-sprayer');
  expect(read).toHaveBeenCalledTimes(1);
  expect(status).toMatchObject({hidden:true,textContent:''});
  read.mockReturnValueOnce(null);
  render('ink-saber','pulse-sprayer');
  expect(status).toMatchObject({hidden:true,textContent:''});
 });
});
