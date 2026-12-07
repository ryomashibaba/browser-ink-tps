import { describe, expect, it } from 'vitest';
import { f4AimHintState } from './F4AimHint';

describe('F4 reticle guidance',()=>{
 it('does not flicker while briefly moving past cover; clears immediately on a new result',()=>{
  const first=f4AimHintState(null,'BARREL_BLOCKED',20);
  expect(first?.label).toBe('');
  expect(f4AimHintState(first,'BARREL_BLOCKED',25)?.label).toBe('');
  const shown=f4AimHintState(first,'BARREL_BLOCKED',26);
  expect(shown?.label).toBeTruthy();
  expect(f4AimHintState(shown,'ON_TARGET',27)).toBeNull();
  expect(f4AimHintState(shown,'HIT',27)).toBeNull();
  expect(f4AimHintState(shown,'SPLAT',27)).toBeNull();
 });
 it('shows immediately when empty and never upgrades an approximate distance into exact range',()=>{
  const empty=f4AimHintState(null,'LOW_INK',5);
  expect(empty?.label).toBeTruthy();
  expect(f4AimHintState(empty,'DISTANT_TARGET',6)).toBeNull();
  expect(f4AimHintState(empty,'OUT_OF_RANGE',6)?.label).toBe('');
 });
 it('does not preserve old cover between pause, weapon/cue changes or clocks resetting',()=>{
  const first=f4AimHintState(null,'GUARDED_TARGET',20);
  const shown=f4AimHintState(first,'GUARDED_TARGET',27);
  expect(shown?.label).toBeTruthy();
  expect(f4AimHintState(shown,null,28)).toBeNull();
  expect(f4AimHintState(shown,'GUARDED_TARGET',0)?.label).toBe('');
  expect(f4AimHintState(shown,'BARREL_BLOCKED',29)?.label).toBe('');
 });
});
it('keeps the crossing warning separate from a confirmed hit',()=>{
 const p=f4AimHintState(null,'MOVING_TARGET',10);
 expect(p?.label).toBe('');
 const shown=f4AimHintState(p,'MOVING_TARGET',16);
 expect(shown?.label).toBe('相手が横切っています');
 expect(f4AimHintState(shown,'HIT',17)).toBeNull();
});
