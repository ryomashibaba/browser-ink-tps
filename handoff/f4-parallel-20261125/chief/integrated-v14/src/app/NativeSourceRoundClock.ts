// Match time is independent of the continuous native physics tick. The
// seven actual CPU rejoins gate its first sample; pause does not invoke it.
export const NATIVE_SOURCE_TICK_RATE=60;
export const NATIVE_SOURCE_ROUND_TICKS=180*NATIVE_SOURCE_TICK_RATE;

export class NativeSourceRoundClock {
 private elapsed=0;

 get tick():number{return this.elapsed;}
 get nextTick():number{return Math.min(this.elapsed+1,NATIVE_SOURCE_ROUND_TICKS);}
 get remainingSeconds():number{
  return (NATIVE_SOURCE_ROUND_TICKS-this.elapsed)/NATIVE_SOURCE_TICK_RATE;
 }

 /** Call once for each fixed step in PLAYING (including the rejoin step).
  * True only for the single terminal step; never count beyond it. */
 advancePlayingTick():boolean{
  if(this.elapsed>=NATIVE_SOURCE_ROUND_TICKS)return false;
  this.elapsed++;
  return this.elapsed===NATIVE_SOURCE_ROUND_TICKS;
 }
}
