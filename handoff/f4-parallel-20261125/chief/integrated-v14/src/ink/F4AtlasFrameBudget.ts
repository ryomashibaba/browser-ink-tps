/** Caps CPU-built GPU brush geometry across all visible F4 atlases per frame.
 * Paint authority and per-atlas FIFO order stay in the existing renderer. */
export const F4_ATLAS_FRAME_QUADS = 16_383;
export type F4AtlasDrain = {
  readonly pending: number;
  flush: (quads: number) => number;
};

export function drainF4AtlasFrame(
  atlases: readonly F4AtlasDrain[], start: number, limit = F4_ATLAS_FRAME_QUADS
): number {
  if (!atlases.length) return 0;
  const offset = start % atlases.length;
  const active = [...atlases.slice(offset), ...atlases.slice(0, offset)]
    .filter(atlas => atlas.pending > 0);
  let remaining = limit;
  for (let i = 0; i < active.length && remaining > 0; i += 1) {
    // Every live atlas gets a share; small queues pass unused capacity to
    // later atlases. Rotate the first turn so a busy tile cannot dominate.
    const allowance = Math.max(1, Math.floor(remaining / (active.length - i)));
    const used = active[i]!.flush(allowance);
    remaining -= used;
  }
  return (offset + 1) % atlases.length;
}
