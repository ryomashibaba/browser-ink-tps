// Additional short physical probe directions, not contact authority.
// Only while moving along a previously attached wall. Never extend reach.
const unit=v=>{
 if(!v||![v.x,v.z].every(Number.isFinite))return null;
 const length=Math.hypot(v.x,v.z);
 return length>1e-8?{x:v.x/length,z:v.z/length}:null;
};
export function f4WallCornerDirections(desired,previousNormal){
 const d=unit(desired),n=unit(previousNormal);
 if(!d||!n||Math.hypot(desired.x,desired.z)<.35)return [];
 const tangent=Math.abs(d.x*n.z-d.z*n.x);
 if(tangent<.55)return [];
 // Rotate around current input, never around a distant target.
 const c=Math.cos(Math.PI/6),s=Math.sin(Math.PI/6);
 return [{x:d.x*c-d.z*s,z:d.x*s+d.z*c},
         {x:d.x*c+d.z*s,z:-d.x*s+d.z*c}];
}
export function f4WallCornerContactEligible(desired,previousNormal,newNormal,threshold){
 const d=unit(desired),p=unit(previousNormal),n=unit(newNormal);
 if(!d||!p||!n||!Number.isFinite(threshold)||threshold<=0||threshold>1||
    Math.abs(newNormal.y??0)>.15||Math.abs(previousNormal.y??0)>.15)return false;
 // No alternate sample on the same plane or a parallel opposite wall:
 // a neutral/enemy cell at the current physical contact stays a veto.
 if(Math.abs(p.x*n.x+p.z*n.z)>.80)return false;
 return -(desired.x*n.x+desired.z*n.z)>=threshold;
}
export function f4WallCrestSnapAllowed(crestAuthorized,verticalSpeed){
 return !(crestAuthorized===true&&Number.isFinite(verticalSpeed)&&verticalSpeed>0);
}
