// Tracks the F4 menu's request only. The document's real pointer lock and
// existing match-state gates still decide whether gameplay may resume.
export class F4PointerLockRequest {
 private pending: {eventDriven:boolean}|null=null;

 begin(focused:boolean,request:()=>void|Promise<void>,onRequested:()=>void,
       onRejected:()=>void):boolean{
  if(this.pending!==null)return false;
  const attempt={eventDriven:false};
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
   attempt.eventDriven=result===undefined;
   if(!attempt.eventDriven)void Promise.resolve(result).catch(reject);
  }
  catch{reject();}
  return true;
 }

 // Modern browsers may emit pointerlockerror AND reject. Use only the
 // request's Promise there; a late document event has no attempt identity.
 rejectEvent(onRejected:()=>void):void{
  if(!this.pending?.eventDriven)return;
  this.pending=null;
  onRejected();
 }

 acquired():void{this.pending=null;}
}
