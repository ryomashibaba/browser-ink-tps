import {describe,expect,it,vi} from 'vitest';
import {F4PointerLockRequest} from './F4PointerLockRequest';

const setup=()=>{
 const flow=new F4PointerLockRequest(),requested=vi.fn(),rejected=vi.fn();
 const browser=vi.fn<()=>void|Promise<void>>();
 return {flow,browser,requested,rejected,
  begin:(focused=true)=>flow.begin(focused,browser,requested,rejected)};
};

describe('F4 real pointer-lock menu request',()=>{
 it('coalesces double clicks while the browser is deciding',()=>{
  const {flow,browser,requested,rejected,begin}=setup();
  expect(begin()).toBe(true);
  expect(begin()).toBe(false);
  expect(browser).toHaveBeenCalledTimes(1);
  expect(requested).toHaveBeenCalledTimes(1);
  expect(flow.observeCanvasLock(vi.fn())).toBe(true);
  expect(rejected).not.toHaveBeenCalled();
  expect(begin()).toBe(true);
 });

 it('reports legacy event-only refusal and allows a fresh click',()=>{
  const {flow,browser,rejected,begin}=setup();
  begin();
  flow.rejectEvent(rejected);
  flow.rejectEvent(rejected);
  expect(rejected).toHaveBeenCalledTimes(1);
  begin();
  expect(browser).toHaveBeenCalledTimes(2);
 });

 it('ignores rejection from an already superseded Promise',async()=>{
  const {flow,browser,rejected,begin}=setup();
  let rejectOld!: (reason?: unknown)=>void;
  browser.mockReturnValueOnce(new Promise<void>((_resolve,reject)=>{rejectOld=reject;}));
  begin();
  expect(flow.cancel()).toBe(true);
  browser.mockReturnValueOnce(new Promise<void>(()=>{}));
  begin();
  flow.rejectEvent(rejected);
  rejectOld(new Error('old failure'));
  await Promise.resolve();
  expect(rejected).not.toHaveBeenCalled();
  expect(begin()).toBe(false);
 });

 it('reports Promise rejection once and permits a new attempt',async()=>{
  const {flow,browser,rejected,begin}=setup();
  browser.mockImplementationOnce(()=>Promise.reject(new Error('refused')));
  begin();
  flow.rejectEvent(rejected);
  expect(rejected).not.toHaveBeenCalled();
  await Promise.resolve();
  flow.rejectEvent(rejected);
  expect(rejected).toHaveBeenCalledTimes(1);
  expect(begin()).toBe(true);
 });

 it('reports synchronous browser refusal and releases the pending click',()=>{
  const {browser,rejected,begin}=setup();
  browser.mockImplementationOnce(()=>{throw new Error('refused');});
  begin();
  expect(rejected).toHaveBeenCalledTimes(1);
  expect(begin()).toBe(true);
 });

 it('never asks a hidden or unfocused browser for a lock',()=>{
  const {browser,requested,rejected,begin}=setup();
  expect(begin(false)).toBe(false);
  expect(requested).toHaveBeenCalledBefore(rejected);
  expect(browser).not.toHaveBeenCalled();
  expect(begin()).toBe(true);
 });
});
