import {afterEach,describe,expect,it,vi} from 'vitest';
import {UndertowF3PlayablePreviewApp} from './UndertowF3PlayablePreviewApp';
import type {FrontFoot} from './F4FrontRoute';
function fixture(){
 const canvas={};
 const doc={pointerLockElement:canvas as object|null};
 vi.stubGlobal('document',doc);
 const foot={x:0,y:3,z:50};
 const view={x:0,z:-1};
 const opponent={visible:false};
 const coach={hidden:true,textContent:'',dataset:{t21F4ReturnState:'OLD'} as Record<string,string>};
 const audit=vi.fn((_i:number,_route:string)=>({admitted:true,shortGoal:[0,3,49] as FrontFoot}));
 const app={
  f4ReturnCoach:coach,f4HumanOriginalReturnGuide:[[0,3,47],[0,3,49],[0,3,51]],
  f4FrontLastAudit:-Infinity,f4FrontStep:null,f4WholeTrimeshInstalled:true,matchState:'PLAYING',
  stopReason:null,paused:false,canvas,f4SpecialProbe:false,resources:{currentHp:100},
  player:{currentMode:'HUMAN',getPosition:()=>({x:foot.x,y:foot.y+.87,z:foot.z})},
  stats:{playerGrounded:true},clock:{tick:5},camera:{getFlatForward:()=>view,
   sourceCombatAimSnapshot:()=>opponent.visible?{id:'B1'}:null},auditF4HumanResearchPath:audit
 };
 const render=()=>Reflect.get(UndertowF3PlayablePreviewApp.prototype,'refreshF4FrontApproach').call(app);
 return {foot,view,opponent,coach,audit,app,doc,render};
}
afterEach(()=>vi.unstubAllGlobals());
describe('normal match approach display',()=>{
 it('only displays a native-audited short step; adjusts to camera turn without writing input',()=>{
  const {view,coach,audit,app,render}=fixture();
  render();expect(audit).toHaveBeenCalledExactlyOnceWith(1,'return');
  expect(coach.hidden).toBe(false);
  expect(coach.textContent.startsWith('↑')).toBe(true);
  expect(coach.dataset).toEqual({f4FrontStatus:'PHYSICAL_STEP'});
  view.x=1;view.z=0;app.clock.tick++;
  render();expect(audit).toHaveBeenCalledTimes(1);
  expect(coach.textContent.startsWith('←')).toBe(true);
 });
 it('immediately hides on seeing an opponent, falling, pausing, or rejected route',()=>{
  const {opponent,audit,app,coach,render}=fixture();
  render();expect(coach.hidden).toBe(false);
  opponent.visible=true;
  render();expect(coach.hidden).toBe(true);expect(coach.dataset.f4FrontStatus).toBeUndefined();
  opponent.visible=false;app.clock.tick+=24;
  app.stats.playerGrounded=false;
  render();expect(coach.hidden).toBe(true);expect(audit).toHaveBeenCalledTimes(1);
  app.stats.playerGrounded=true;app.paused=true;
  render();expect(coach.hidden).toBe(true);
  app.paused=false;audit.mockReturnValueOnce({admitted:false,shortGoal:[0,3,49]});
  audit.mockReturnValueOnce({admitted:false,shortGoal:[0,3,47]});
  render();expect(coach.hidden).toBe(true);
 });
 it('holds a boundary arrow briefly but forgets its direction when covered by combat',()=>{
  const {opponent,view,coach,render,app}=fixture();
  const face=(deg:number)=>{view.x=-Math.sin(deg*Math.PI/180);view.z=-Math.cos(deg*Math.PI/180);};
  face(21);render();expect(coach.textContent.startsWith('↑')).toBe(true);
  face(23);render();expect(coach.textContent.startsWith('↑')).toBe(true);
  opponent.visible=true;render();expect(coach.hidden).toBe(true);
  opponent.visible=false;app.clock.tick+=24;render();
  expect(coach.textContent.startsWith('↗')).toBe(true);
 });
 it('does not turn a passed step into a backwards hint and rate-limits the next audit',()=>{
  const {foot,coach,audit,app,render}=fixture();render();
  foot.z=48.8;app.clock.tick+=6;
  render();expect(coach.hidden).toBe(true);expect(audit).toHaveBeenCalledTimes(1);
  app.clock.tick+=6;
  audit.mockReturnValueOnce({admitted:true,shortGoal:[0,3,47.7]});
  render();expect(audit).toHaveBeenCalledTimes(2);
  expect(coach.textContent.startsWith('↑')).toBe(true);
 });
});
