const actionable={
 MOVING_TARGET:'相手が横切っています',
 LOW_INK:'\u30A4\u30F3\u30AF\u4E0D\u8DB3',
 BARREL_BLOCKED:'\u5C04\u7DDA\u304C\u906E\u3089\u308C\u3066\u3044\u307E\u3059',
 OUT_OF_RANGE:'\u5C04\u7A0B\u5916',
 SHOT_PATH_MISS:'\u4ECA\u306E\u5F3E\u9053\u3067\u306F\u76F8\u624B\u306B\u5C4A\u304D\u307E\u305B\u3093',
 CHARGE_REQUIRED:'\u9577\u62BC\u3057\u3067\u30C1\u30E3\u30FC\u30B8',
 GUARDED_TARGET:'\u30AC\u30FC\u30C9\u4E2D',
} as const;
type Cue=keyof typeof actionable;
export type F4AimHintState={cue:Cue;since:number;tick:number;label:string};

/** Keep labels for actionable obstructions only. Don't leave text under the
 * reticle when confirmation takes over or a pose/contact becomes unknown. */
export function f4AimHintState(previous:F4AimHintState|null,cue:string|null,tick:number):F4AimHintState|null {
 if(!cue||!Object.hasOwn(actionable,cue)||!Number.isSafeInteger(tick)||tick<0)return null;
 const key=cue as Cue;
 const since=previous?.cue===key&&tick>=previous.tick?previous.since:tick;
 const dwell=key==='LOW_INK'?0:6;
 return {cue:key,since,tick,label:tick-since>=dwell?actionable[key]:''};
}