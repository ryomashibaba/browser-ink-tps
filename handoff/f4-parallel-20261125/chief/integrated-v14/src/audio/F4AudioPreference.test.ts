import {afterEach,describe,expect,it,vi} from 'vitest';
import {SourcePracticeAudio} from './SourcePracticeAudio';

type Listener=(event:any)=>void;
function browser(initial=new Map<string,string>(),blocked=false){
 const canvas={dataset:{}} as HTMLCanvasElement;
 const listeners=new Map<string,Listener>();
 const store={getItem:(k:string)=>initial.get(k)??null,setItem:(k:string,v:string)=>initial.set(k,v)};
 const window={addEventListener:(event:string,handler:Listener)=>listeners.set(event,handler),
  get localStorage(){if(blocked)throw new Error('storage denied');return store;}};
 vi.stubGlobal('window',window);
 vi.stubGlobal('document',{pointerLockElement:canvas,createElement:()=>({dataset:{},style:{},setAttribute:()=>{}}),
  body:{appendChild:()=>{}},addEventListener:()=>{}});
 const audio=new SourcePracticeAudio(canvas);
 return {canvas,audio,listeners,key:(code:string)=>listeners.get('keydown')!({code,preventDefault:()=>{}})};
}
afterEach(()=>vi.unstubAllGlobals());

describe('F4 replay keeps the real player audio preference',()=>{
 it('retains sound-off through new canvas and pointer gesture, and unmute through the next replay',()=>{
  const storage=new Map<string,string>();
  const first=browser(storage);first.audio.enableF4Mixer();first.key('KeyN');
  expect(first.canvas.dataset.t21SourceAudio).toBe('MUTED');
  const replay=browser(storage);replay.audio.enableF4Mixer();
  expect(replay.canvas.dataset.t21SourceAudio).toBe('MUTED');
  replay.listeners.get('pointerdown')?.({});
  expect(replay.canvas.dataset.t21SourceAudio).toBe('MUTED');
  replay.key('KeyN');expect(replay.canvas.dataset.t21SourceAudio).toBe('UNAVAILABLE');
  const again=browser(storage);again.audio.enableF4Mixer();
  expect(again.canvas.dataset.t21SourceAudio).toBe('WAITING_USER_GESTURE');
 });
 it('leaves old mode independent and keeps the current mute when storage access is denied',()=>{
  const blocked=browser(new Map(),true);
  expect(()=>blocked.audio.enableF4Mixer()).not.toThrow();
  expect(()=>blocked.key('KeyN')).not.toThrow();
  expect(blocked.canvas.dataset.t21SourceAudio).toBe('MUTED');
  const legacyStorage=new Map<string,string>();
  const clean=browser(legacyStorage);clean.key('KeyN');
  expect(legacyStorage.size).toBe(0);
  expect(clean.canvas.dataset.t21SourceAudio).toBe('MUTED');
 });
});
