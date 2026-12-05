import {Vec3} from 'playcanvas';
import {expect,it,vi} from 'vitest';
import {Team} from '../ink/types';
import {GameFeedback} from './GameFeedback';

it('keeps confirmed side damage audible at full volume without changing foreground or geometry',()=>{
 const tone=vi.fn((..._args:unknown[])=>true),fx=vi.fn((..._args:unknown[])=>{});
 const feedback=Object.assign(Object.create(GameFeedback.prototype),{
   f4Presentation:true,listener:[0,0,0,0,-1],handledCues:new Set(),spawnFx:fx,playTone:tone,
 }) as GameFeedback;
 const hit=new Vec3(2,0,1);
 feedback.confirmedNativeHumanDamage(Team.B,hit,0,new Vec3(1,0,0));
 expect(tone).not.toHaveBeenCalled();
 feedback.confirmedNativeHumanDamage(Team.B,hit,35,new Vec3(1,0,0));
 feedback.confirmedNativeHumanDamage(Team.B,hit,35,new Vec3(-1,0,0));
 feedback.confirmedNativeHumanDamage(Team.B,hit,35,new Vec3(0,-1,0));
 feedback.confirmedNativeHumanDamage(Team.B,hit,35);
 expect(tone.mock.calls.map(c=>c.slice(5))).toEqual([
   [2,undefined,undefined,'local-hurt',.65],[2,undefined,undefined,'local-hurt',-.65],
   [2,undefined,undefined,'local-hurt',0],[2,undefined,undefined,'local-hurt',0],
 ]);
 for(const call of tone.mock.calls)expect(call[1]).toBe(.024);
 expect(fx.mock.calls[0]?.[1]).toBe(hit);
});
