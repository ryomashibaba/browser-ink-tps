type Point=Readonly<{x:number;y:number;z:number}>;
type Ally=Readonly<{id:string;foot:Point;eligible:boolean}>;
type Role='FRONT'|'MID'|'ANCHOR';
type Posture='EVEN'|'PRESS'|'REGROUP';
type HoldState={foot:Point;forwardSign:1|-1;role:Role;posture:Posture;recovering:boolean;tick:number;nextTick:number;allies:readonly Ally[];transferPoints:readonly Point[]};
export function f4RankReturnAllies(s:{foot:Point;forwardSign:1|-1;role:Role;allies:readonly Ally[]}):{allyId:string;point:Point;score:number}[];
export function f4ReturnJoined(foot:Point,forwardSign:1|-1,allies:readonly Ally[]):boolean;
export function f4CenterHoldDue(s:HoldState):boolean;
export function f4CenterHoldCandidates(s:HoldState):Point[];
