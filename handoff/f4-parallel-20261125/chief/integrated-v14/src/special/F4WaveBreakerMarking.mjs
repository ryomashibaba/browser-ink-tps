// A hit from one of the real expanding shock waves applies the original
// eight-second tracking mark; deployment alone never reveals nearby enemies.
export const WAVE_BREAKER_MARK_TICKS=8*60;
export function markWaveBreakerUntil(marks,id,lifeId,expiresAt){
 if(!Array.isArray(marks)||typeof id!=='string'||!id||typeof lifeId!=='string'||!lifeId||
    !Number.isSafeInteger(expiresAt)||expiresAt<=0)return marks;
 const old=marks.find(mark=>mark.id===id&&mark.lifeId===lifeId);
 if(old)old.expiresAt=Math.max(old.expiresAt,expiresAt);
 else marks.push({id,lifeId,expiresAt});
 return marks;
}
export function markWaveBreakerHit(marks,id,lifeId,tick){
 if(!Number.isSafeInteger(tick)||tick<0)return marks;
 return markWaveBreakerUntil(marks,id,lifeId,tick+WAVE_BREAKER_MARK_TICKS);
}

/** A mark follows one real life and expires on the authored initial-mark window. */
export function liveWaveBreakerMarkIds(marks,tick,lifeIdFor){
 if(!Array.isArray(marks)||!Number.isSafeInteger(tick)||tick<0||typeof lifeIdFor!=='function')return [];
 const ids=[];
 for(const mark of marks){
  if(!mark||typeof mark.id!=='string'||!mark.id||typeof mark.lifeId!=='string'||
     !Number.isSafeInteger(mark.expiresAt)||tick>=mark.expiresAt)continue;
  if(lifeIdFor(mark.id)===mark.lifeId)ids.push(mark.id);
 }
 return [...new Set(ids)];
}
