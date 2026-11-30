import {describe,it,expect} from 'vitest';
import {markWaveBreakerHit,markWaveBreakerUntil,liveWaveBreakerMarkIds,
 WAVE_BREAKER_MARK_TICKS} from './F4WaveBreakerMarking.mjs';

describe('F4 Wave Breaker mark lifecycle',()=>{
 it('does not mark an enemy until an actual shock-wave hit is reported',()=>{
  const marks: {id:string;lifeId:string;expiresAt:number}[]=[];
  expect(marks).toEqual([]);
  markWaveBreakerHit(marks,'B1','B1:4',120);
  expect(marks).toEqual([{id:'B1',lifeId:'B1:4',expiresAt:120+WAVE_BREAKER_MARK_TICKS}]);
 });
 it('keeps the physically hit life marked for eight seconds, then expires',()=>{
  const marks: {id:string;lifeId:string;expiresAt:number}[]=[];
  markWaveBreakerHit(marks,'B1','B1:4',120);
  const live=(id:string)=>id==='B1'?'B1:4':null;
  expect(liveWaveBreakerMarkIds(marks,120+WAVE_BREAKER_MARK_TICKS-1,live)).toEqual(['B1']);
  expect(liveWaveBreakerMarkIds(marks,120+WAVE_BREAKER_MARK_TICKS,live)).toEqual([]);
  expect(liveWaveBreakerMarkIds(marks,130,()=> 'B1:5')).toEqual([]);
 });
 it('does not carry a dead actor mark into a respawned life',()=>{
  const marks: {id:string;lifeId:string;expiresAt:number}[]=[];
  markWaveBreakerHit(marks,'B2','B2:7',300);
  expect(liveWaveBreakerMarkIds(marks,301,()=>null)).toEqual([]);
  expect(liveWaveBreakerMarkIds(marks,302,()=> 'B2:8')).toEqual([]);
  expect(liveWaveBreakerMarkIds(marks,303,()=> 'B2:7')).toEqual(['B2']);
 });
 it('extends only the same life mark and rejects invalid hits',()=>{
  const marks: {id:string;lifeId:string;expiresAt:number}[]=[];
  markWaveBreakerHit(marks,'B1','B1:4',120);
  markWaveBreakerHit(marks,'B1','B1:4',130);
  markWaveBreakerHit(marks,'B1','B1:5',130);
  markWaveBreakerHit(marks,'','B1:5',130);
  expect(marks).toEqual([
   {id:'B1',lifeId:'B1:4',expiresAt:130+WAVE_BREAKER_MARK_TICKS},
   {id:'B1',lifeId:'B1:5',expiresAt:130+WAVE_BREAKER_MARK_TICKS}
  ]);
 });
 it('refreshes placement marks without shortening a 480-tick wave mark',()=>{
  const marks: {id:string;lifeId:string;expiresAt:number}[]=[];
  markWaveBreakerHit(marks,'B1','B1:4',120);
  markWaveBreakerUntil(marks,'B1','B1:4',200);
  expect(marks[0]?.expiresAt).toBe(120+WAVE_BREAKER_MARK_TICKS);
  markWaveBreakerUntil(marks,'B1','B1:4',700);
  markWaveBreakerUntil(marks,'B1','B1:4',650);
  expect(marks[0]?.expiresAt).toBe(700);
  markWaveBreakerUntil(marks,'B1','B1:5',180);
  expect(marks).toHaveLength(2);
 });
});
