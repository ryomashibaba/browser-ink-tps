// Presentation only. No gameplay state or RNG.
export function chooseSlot(slots,priority){
 let free=0,first=-1,weak=-1;
 for(let i=0;i<slots.length;i++){const s=slots[i];if(s.ttl<=0){free++;if(first<0)first=i;}else if(s.mode!=='FUSE'&&(s.priority??0)<priority&&(weak<0||(s.priority??0)<(slots[weak].priority??0)||((s.priority??0)===(slots[weak].priority??0)&&s.ttl<slots[weak].ttl)))weak=i;}
 // Keep two free slots for real local HP/lifecycle cues (priority 4).
 // Ordinary impact/fuse reserves and protection of existing fuses remain.
 const reserve=priority>=4?0:priority>=2?2:10;
 return first>=0&&free>reserve?first:priority>=2?weak:-1;
}

export function droplet(index,count,phase,speed,up){const a=phase+index*2*Math.PI/count;return [Math.cos(a)*speed,up*(.8+.2*(index%3)),Math.sin(a)*speed];}

// Distance LOD affects only extra decorative droplets, never the central cue.
export function particleBudget(count,distanceSq){
 if(!Number.isSafeInteger(count)||count<=0)return 0;
 if(!Number.isFinite(distanceSq)||distanceSq<0)return count;
 if(distanceSq<=144)return count;
 if(distanceSq<=576)return Math.max(1,Math.ceil(count*.5));
 if(distanceSq<=1764)return Math.min(2,count);
 return 0;
}
export function pose(x,y,z,vx,vy,vz,t,duration,size){
 const remaining=Math.max(0,Math.min(1,1-t/duration));
 return [x+vx*t,y+vy*t-3.2*t*t,z+vz*t,size*remaining*(1.35-.35*remaining)];
}

 // Deterministic presentation-only variation; not gameplay randomness.
 export function dropletVariation(index){
  return [0.78+(index%4)*0.14,0.82+((index*3)%5)*0.09];
 }
 // Elongate along the instantaneous ballistic tangent, round at the apex.
 // Euler convention is Rz*Ry*Rx, matching the PlayCanvas local rotation.
 export function dropletShape(vx,vy,vz,t){
  const y=vy-6.4*t, speed=Math.hypot(vx,y,vz);
  if(!Number.isFinite(speed)||speed<1e-5)return [1,0,0];
  const stretch=1+Math.min(1.2,speed*.32);
  return [stretch,Math.asin(Math.max(-1,Math.min(1,vz/speed)))*180/Math.PI,
   Math.atan2(-vx,y)*180/Math.PI];
 }
 // Impact scale describes art only. The same real collision remains the trigger.
 export function impactSpray(kind){
  switch(kind){
   case 'BLASTER': return [5,.080,1.8,1.4,.24];
   case 'ROLLER': case 'BRUSH': case 'SLOSHER': case 'SPLATANA': return [4,.075,1.5,1.25,.23];
   case 'CHARGER': case 'STRINGER': return [3,.055,1.9,.95,.20];
   case 'SPLATLING': case 'DUALIES': return [2,.052,1.25,.8,.16];
   default:return [3,.065,1.15,.85,.19];
  }
 }

// Render-only envelopes for verified combat cues; no new entities or materials.
export function combatCueScale(mode,progress,base){
 const p=Number.isFinite(progress)?Math.max(0,Math.min(1,progress)):0;
 const b=Number.isFinite(base)?Math.max(0,base):0;
 if(mode==='HIT'){
  const pulse=p<.18?.75+1.25*p/.18:2*(1-p)/.82;
  return [b*pulse,b*pulse*1.45,b*pulse];
 }
 if(mode==='SPLAT'){
  const burst=p<.32?.75+2.05*p/.32:2.8*(1-p)/.68;
  return [b*burst,b*burst*(.95-.48*p),b*burst];
 }
 return [b,b,b];
}
