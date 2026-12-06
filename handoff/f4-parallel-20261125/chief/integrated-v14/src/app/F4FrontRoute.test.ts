import {describe,expect,it} from 'vitest';
import {f4FrontArrow,f4FrontSampleCurrent,f4FrontTargets,f4FrontStepAhead} from './F4FrontRoute';
const foot=[0,3,50] as const;
describe('original-frontline advisory will not invent a shortcut',()=>{
 it('looks closer toward center and excludes other floors or backwards nodes',()=>{
  expect(f4FrontTargets(foot,[[0,0,47],[1,3,49],[0,3,51],[1,3.1,46],[1,3,39]])).toEqual([1,3]);
  expect(f4FrontTargets([0,0,25],[[0,0,24],[0,0,23]])).toEqual([]);
  expect(f4FrontTargets(foot,[[0,20,49],[0,3,14]])).toEqual([]);
 });
 it('translates the checked next step into the current view, not the last aim',()=>{
  expect(f4FrontArrow(foot,[0,3,49],{x:0,z:-1})).toBe('↑');
  expect(f4FrontArrow(foot,[1,3,49],{x:0,z:-1})).toBe('↗');
  expect(f4FrontArrow(foot,[0,3,49],{x:1,z:0})).toBe('←');
  expect(f4FrontArrow(foot,foot,{x:1,z:0})).toBeNull();
 });
 it('stays readable through small adjacent-boundary oscillations and follows real turns promptly',()=>{
  const target=[0,3,49] as const;
  const face=(deg:number)=>({x:-Math.sin(deg*Math.PI/180),z:-Math.cos(deg*Math.PI/180)});
  const initial=f4FrontArrow(foot,target,face(21));
  expect(initial).toBe('↑');
  expect(f4FrontArrow(foot,target,face(23),initial)).toBe('↑');
  expect(f4FrontArrow(foot,target,face(29),initial)).toBe('↗');
  expect(f4FrontArrow(foot,target,face(90),initial)).toBe('→');
  expect(f4FrontArrow(foot,target,face(-179),'↓')).toBe('↓');
 });
 it('invalidates a stale or displaced audit even across a floor boundary',()=>{
  expect(f4FrontSampleCurrent(12,0,foot,foot)).toBe(true);
  expect(f4FrontSampleCurrent(24,0,foot,foot)).toBe(false);
  expect(f4FrontSampleCurrent(5,8,foot,foot)).toBe(false);
  expect(f4FrontSampleCurrent(8,0,foot,[0,3.5,50])).toBe(false);
  expect(f4FrontSampleCurrent(8,0,foot,[2,3,50])).toBe(false);
 });
 it('does not point backwards after the player passes the previous audited step',()=>{
  expect(f4FrontStepAhead([0,3,49.5],[0,3,49],foot)).toBe(true);
  expect(f4FrontStepAhead([0,3,48.8],[0,3,49],foot)).toBe(false);
  expect(f4FrontStepAhead([.3,3,49],[0,3,49],foot)).toBe(false);
 });
});
