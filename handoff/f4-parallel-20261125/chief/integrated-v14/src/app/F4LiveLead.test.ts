import {describe,expect,it} from 'vitest';
import {f4LiveLead,f4TurfPresentation,f4PauseScoreLabel} from './F4PlayerPresentation.mjs';
const live=(a:number,b:number)=>({kind:'LIVE' as const,title:'',detail:'',a,b,neutral:null});
describe('F4 paused provisional score',()=>{
 it('uses actual scores in staging and pause, with explicit provisional status',()=>{
  const score={status:'LIVE',winner:'NONE',progress:1,areaA:42,areaB:38,neutralArea:20,totalProjectedM2:100,percentA:42,percentB:38} as const;
  for(const phase of ['STAGING','PLAYING'])
   expect(f4PauseScoreLabel(score,phase)).toBe('暫定得点 A 42.0% / B 38.0% · 正式勝敗未認証');
  expect(f4PauseScoreLabel(score,'PLAYING',true)).toContain('試合停止');
  expect(f4PauseScoreLabel(null,'PLAYING')).toContain('集計保留');
  expect(f4PauseScoreLabel({...score,percentA:99},'PLAYING')).toContain('集計保留');
 });
});
describe('F4 live tactical lead',()=>{
 it('shows current displayed lead without implying a final winner',()=>{
  expect(f4LiveLead(live(44.4,35.1))).toEqual({state:'AHEAD',text:'自チーム 優勢 · 9.3 pt差'});
  expect(f4LiveLead(live(35.1,44.4))).toEqual({state:'BEHIND',text:'敵チーム 優勢 · 9.3 pt差'});
  expect(f4LiveLead(live(35.9,35.1))).toEqual({state:'CLOSE',text:'自チーム 僅差で優勢 · 0.8 pt差'});
  expect(f4LiveLead(live(35.1,35.9))).toEqual({state:'CLOSE',text:'敵チーム 僅差で優勢 · 0.8 pt差'});
 });
 it('matches scoreboard rounding and recognizes unpainted start',()=>{
  expect(f4LiveLead(live(0,0))?.state).toBe('START');
  expect(f4LiveLead(live(.001,0))?.state).toBe('TIE');
  expect(f4LiveLead(live(35.01,35.04))?.state).toBe('TIE');
  expect(f4LiveLead(live(35.05,35.04))?.state).toBe('TIE');
  expect(f4LiveLead(live(50,50))?.state).toBe('TIE');
  expect(f4LiveLead(live(30,29))?.state).toBe('AHEAD');
 });
 it('never shows a lead for held, invalid, stopped or final scores',()=>{
  for(const kind of ['HOLD','BUILDING','FINAL'] as const)
   expect(f4LiveLead({...live(40,30),kind})).toBeNull();
  expect(f4LiveLead(live(60,60))).toBeNull();
  expect(f4LiveLead(live(NaN,30))).toBeNull();
  expect(f4LiveLead(f4TurfPresentation(null,'PLAYING',true))).toBeNull();
 });
});
