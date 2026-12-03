import { describe, expect, it, vi } from 'vitest';
import { f4MountWeaponPicker } from './F4MatchFlowExtras.mjs';

const elem = (obj: unknown) => obj as HTMLElement;

describe('F4 weapon picker mounted in the real pause layout', () => {
 it('places the picker after the native label inside its nested scrolling body', () => {
  const grid = elem({});
  const scrollBody: unknown[] = [];
  const label = elem({after:vi.fn((grid: HTMLElement) => {
   scrollBody.splice(scrollBody.indexOf(label)+1,0,grid);
  })});
  const footer = elem({});
  scrollBody.push(label);
  const nativeShell = [scrollBody,footer];
  const pauseBody = elem({contains: (node: HTMLElement) => scrollBody.includes(node)});
  expect(f4MountWeaponPicker(pauseBody,label,grid)).toBe(true);
  expect(nativeShell).toEqual([[label,grid],footer]);
 });
 it('does not mount outside the native pause body or without a label', () => {
  const after = vi.fn();
  const label = elem({after});
  const pauseBody = elem({contains: () => false});
  expect(f4MountWeaponPicker(pauseBody,label,elem({}))).toBe(false);
  expect(f4MountWeaponPicker(pauseBody,null,elem({}))).toBe(false);
  expect(after).not.toHaveBeenCalled();
 });
});
