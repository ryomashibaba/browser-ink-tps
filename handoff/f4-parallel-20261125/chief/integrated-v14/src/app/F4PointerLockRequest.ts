// Both the F4 menu and its canvas use one gesture request. Browser events
// prove actual ownership; on Promise-based browsers the same attempt must
// also resolve. Neither signal may resume a cancelled or superseded round.
type LockAttempt={
 mode:'UNSET'|'EVENT'|'PROMISE';
 fulfilled:boolean;
 onCanvasLock:(()=>void)|null;
};
export class F4PointerLockRequest {
 private pending: LockAttempt|null=null;
 get hasPending():boolean{return this.pending!==null;}

 begin(focused:boolean,request:()=>void|Promise<void>,onRequested:()=>void,
       onRejected:()=>void):boolean{
  if(this.pending!==null)return false;
  const attempt:LockAttempt={mode:'UNSET',fulfilled:false,onCanvasLock:null};
  this.pending=attempt;
  onRequested();
  const reject=()=>{
   if(this.pending!==attempt)return;
   this.pending=null;
   onRejected();
  };
  if(!focused){reject();return false;}
  try{
   const result=request();
   attempt.mode=result===undefined?'EVENT':'PROMISE';
   if(attempt.mode==='PROMISE')void Promise.resolve(result).then(()=>{
    attempt.fulfilled=true;
    this.commit(attempt);
   },reject);
   else this.commit(attempt);
  }
  catch{reject();}
  return true;
 }

 private commit(attempt:LockAttempt):void{
  if(this.pending!==attempt||!attempt.onCanvasLock||attempt.mode==='UNSET'||
     attempt.mode==='PROMISE'&&!attempt.fulfilled)return;
  this.pending=null;
  attempt.onCanvasLock();
 }

 /** Only call with an actual canvas-owned pointerlockchange. Returns false
  * for a stale/unsolicited grant, which the app must immediately release. */
 observeCanvasLock(onAcquired:()=>void):boolean{
  const attempt=this.pending;
  if(!attempt)return false;
  attempt.onCanvasLock=onAcquired;
  this.commit(attempt);
  return true;
 }

 // Modern browsers can emit pointerlockerror AND reject the Promise. A
 // late unscoped document error mustn't overwrite another modern attempt.
 rejectEvent(onRejected:()=>void):void{
  if(this.pending?.mode!=='EVENT')return;
  this.pending=null;
  onRejected();
 }

 // A null state before grant is not evidence about an in-flight request.
 // After ownership was observed, even a null state revokes that grant.
 observeNonCanvasLock(anotherTarget:boolean):boolean{
  if(!anotherTarget&&!this.pending?.onCanvasLock)return false;
  return this.cancel();
 }

 cancel():boolean{
  if(!this.pending)return false;
  this.pending=null;
  return true;
 }
}
