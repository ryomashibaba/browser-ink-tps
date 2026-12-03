import type { PaintApplyResult } from './GameplayInkSystem';
import {NATIVE_SOURCE_ROUND_TICKS,NATIVE_SOURCE_TICK_RATE} from '../app/NativeSourceRoundClock';
import { PaintEventType, PaintSource, Team, type PaintEvent } from './types';

const roster = ['human','A1','A2','A3','B1','B2','B3','B4'] as const;
type Actor = typeof roster[number];
const teamByActor = new Map<string,Team>(roster.map(id => [id,id[0]==='B'?Team.B:Team.A]));

/** Cumulative projected floor ownership gained, not end-of-match territory
 * or official points. Recaptures count; allied repaint and walls do not. */
export class F4MatchPaintLedger {
 private readonly area = new Map<Actor,number>();
 private readonly closingLead = new Map<Actor,number>();
 reset():void { this.area.clear();this.closingLead.clear(); }
 observe(event:PaintEvent,result:PaintApplyResult,roundTick?:number):void {
  const delta=result.f4ProvisionalProjectedAreaM2Changed;
  if(event.type===PaintEventType.Debug||!result.changedCells||
     typeof delta!=='number'||!Number.isFinite(delta)||delta<=0)return;
  const actor=event.source===PaintSource.Human
   ? (event.actorId===undefined||event.actorId==='human'?'human':null)
   : event.source===PaintSource.Cpu
     ? (event.actorId==='human'?null:event.actorId)
     : event.source===PaintSource.Special?event.actorId:null;
  if(!actor||teamByActor.get(actor)!==event.team)return;
  const key=actor as Actor,sum=(this.area.get(key)??0)+delta;
  if(Number.isFinite(sum))this.area.set(key,sum);
  // The tick comes from the match clock, not the event's physical tick
  // (which can include staging ticks). Final-tick raster precedes finish.
  if(roundTick===undefined||!Number.isSafeInteger(roundTick)||
     roundTick<=NATIVE_SOURCE_ROUND_TICKS-NATIVE_SOURCE_TICK_RATE*30||
     roundTick>NATIVE_SOURCE_ROUND_TICKS)return;
  const takeover=result.f4ProvisionalOpposingAreaM2Captured;
  if(typeof takeover!=='number'||!Number.isFinite(takeover)||takeover<0||takeover>delta)return;
  // From this actor's team perspective an opponent's loss also adds to
  // the gap between both teams. This has no effect on the game score.
  const lead=(this.closingLead.get(key)??0)+delta+takeover;
  if(Number.isFinite(lead))this.closingLead.set(key,lead);
 }
 readClosingLead():Record<Actor,number> {
  return Object.fromEntries(roster.map(id=>[id,this.closingLead.get(id)??0])) as Record<Actor,number>;
 }
 read():Record<Actor,number> {
  return Object.fromEntries(roster.map(id=>[id,this.area.get(id)??0])) as Record<Actor,number>;
 }
}
