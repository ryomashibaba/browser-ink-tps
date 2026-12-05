import type { createF3PlayableHud } from './UndertowF3PlayableHud';
type LegacyHud = ReturnType<typeof createF3PlayableHud>;
type F4LiveAction={mode:'HUMAN'|'SQUID';canShoot:boolean;action:string;charge:number;heldChargeStage?:import('../weapons/WeaponCatalog').F4HeldChargeStage|null;chargeReleasePending?:boolean;recovery:string;weaponClass?:import('../weapons/WeaponCatalog').WeaponClass;dodgeCharges?:number;mainAffordable?:boolean;weaponInputLocked?:boolean};
export function f4CompactAction(frame:{hp:number;ink:number;inkRelation?:string},kit:{probe?:boolean;subCost?:number;subUsable?:boolean;live?:F4LiveAction}|null,special:{active?:boolean}|null):{status:string;hint:string;sub:string}|null;

export function f4RespawnNotice(view:{respawn:string|null;danger:string},readDeathRecap?:()=>string|null):string;
export function installCompactF4Hud(legacy: LegacyHud, options: {
  visible(): boolean;
  readDeathRecap?():string|null;
  readKit(): { weapon: string; sub: string; subCost: number; subUsable: boolean; special: string; controls: string; probe?: boolean; turfLabel?:string; live?:F4LiveAction };
  readSpecial(): { authorityComplete: boolean; provisional?:boolean; executorReady: boolean; required?: number; points?: number; ready?: boolean; active: boolean;
    probeState?: 'AVAILABLE'|'ACTIVE'|'LOCKED'|'USED'|'UNSUPPORTED'; probeControls?: string; activationNotice?:string;readyControls?:string } | null;
}): LegacyHud & { refreshCompactVisibility(): void; disposeCompact(): void };

