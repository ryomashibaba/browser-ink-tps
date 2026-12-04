export const F4_LOCAL_PORT: number;
export const F4_LOCAL_PLAY_PATH: string;
export function requireF4LocalVisualPack(root: string): Promise<void>;
export function readPinnedF4LocalTerrain(seedPath?: string): Promise<Buffer>;
