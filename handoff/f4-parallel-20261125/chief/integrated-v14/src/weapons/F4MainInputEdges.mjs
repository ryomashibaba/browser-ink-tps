// A real latched press may end between fixed updates. Instant weapons use
// that edge directly. Charge weapons preserve one native input sample;
// their existing minimum windup and paid release remain authoritative.
export function f4MainInputEdges({allowed,held,pressed,previousHeld,weaponClass}){
 if(allowed!==true)return {held:false,pressed:false,rising:false,falling:false,instantTap:false};
 const realHeld=held===true,was=previousHeld===true,press=pressed===true;
 const instantTap=press&&!realHeld&&!was;
 const effective=realHeld||instantTap&&['CHARGER','STRINGER','SPLATANA'].includes(weaponClass);
 return {held:effective,pressed:press,rising:effective&&!was,falling:!effective&&was,instantTap};
}
export function f4BufferedMainIntent({frame,instantUntil,pressUntil,chargeUntil,saberUntil,railTap,stringerTap}){
 if(!Number.isSafeInteger(frame)||frame<0)return false;
 return railTap===true||stringerTap===true||
  [instantUntil,pressUntil,chargeUntil,saberUntil].some(t=>Number.isSafeInteger(t)&&t>=frame);
}
