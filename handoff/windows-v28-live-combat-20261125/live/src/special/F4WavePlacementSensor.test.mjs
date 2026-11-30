import test from 'node:test';
import assert from 'node:assert/strict';
import {f4WavePlacementRadius as radius,f4WavePlacementContains as contains,f4WavePlacementExpiry as expiry} from './F4WavePlacementSensor.mjs';
const p=(x=0,y=0,z=0)=>({x,y,z});
test('720 placement radius schedule and expiry',()=>{
 assert.equal(radius(3,5.6),0); assert.ok(Math.abs(radius(4,5.6)-1.064)<1e-9);
 assert.ok(Math.abs(radius(10,5.6)-2.24)<1e-9); assert.ok(Math.abs(radius(18,5.6)-3.444)<1e-9);
 assert.ok(radius(57,5.6)>0); assert.equal(radius(58,5.6),0); assert.equal(radius(NaN,5.6),0); assert.equal(radius(18,-1),0);
});
test('real foot cylinder excludes distant and vertically out-of-range targets',()=>{
 assert.ok(contains(p(),p(3),18,5.6)); assert.ok(!contains(p(),p(3.5),18,5.6));
 assert.ok(!contains(p(),p(0,1),18,5.6)); assert.ok(!contains(p(),p(0,-1.5),18,5.6));
 assert.ok(contains(p(),p(0,-1),18,5.6)); assert.ok(!contains(p(),p(NaN),18,5.6));
});
test('placement refresh cannot shorten a wave mark or cross round end',()=>{
 assert.equal(expiry(100,104),149); assert.equal(expiry(100,104,580),580);
 assert.equal(expiry(100,157),202); assert.equal(expiry(100,158),null); assert.equal(expiry(10750,10800),null);
});
