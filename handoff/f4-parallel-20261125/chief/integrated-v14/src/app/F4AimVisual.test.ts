import {describe,expect,it} from 'vitest';
import {f4AimCue,f4AimVisual} from './F4AimPresentation.mjs';

describe('visual F4 aiming states',()=>{
 const aim={splat:false,hit:false,blocked:false,visible:true,guarded:false,distance:4,range:10,exactRange:false};
 it('distinguishes a live camera contact from a verified shot-path prediction without treating either as a hit',()=>{
  const visible=f4AimCue(aim);
  const exact=f4AimCue({...aim,shotPathVerified:true});
  expect(visible).toBe(exact);
  expect(f4AimVisual(visible,false,true)).toEqual({glyph:'⊕',color:'#e9fdff',state:'camera-only'});
  expect(f4AimVisual(exact,true,true)).toEqual({glyph:'⊙',color:'#e9fdff',state:'path-prediction'});
  expect(f4AimVisual(f4AimCue({...aim,hit:true}),true,true)).toEqual({glyph:'×',color:'#fff',state:'result'});
 });
 it('does not convey prediction during occlusion, a warm-up, low ink, or an uncertain sample',()=>{
  for(const [s,expected] of [
   [{blocked:true},'blocked'],[{coverPending:true},'neutral'],[{charging:true},'charge'],
   [{lowInk:true},'resource'],[{guarded:true},'guard'],[{shotMiss:true},'blocked'],
  ] as const)expect(f4AimVisual(f4AimCue({...aim,...s}),false,true).state).toBe(expected);
 });
 it('leaves the legacy non-F4 appearance untouched and keeps moving target warning separate',()=>{
  expect(f4AimVisual('ON_TARGET',false,false).glyph).toBe('⊙');
  expect(f4AimVisual('MOVING_TARGET',true,true).state).toBe('motion');
  expect(f4AimVisual('SPLAT',false,true).state).toBe('result');
 });
});
