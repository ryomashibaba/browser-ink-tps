import { constants } from 'node:fs';
import { access, open, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

export const F4_LOCAL_PORT = 4176;
export const F4_LOCAL_PLAY_PATH = '/play-f4.html';

const maxBytes = 48 * 1024;
// Deterministic original-terrain extractor outputs only. Shared by the
// local launcher and the existing same-origin Vite route.
const digests = new Set([
  '1be11fc133cabe79c65cf3ff21fd7b4a94ed6170665d930ecc1986e41c6d22bd',
  '0dc7619966269fd7971684d3e41460bf589e6db084c12d7dc025379500a2cd51',
  'f1abf5d891b6ba00320eef8f0e7bb8f0596450438023f2f9efeb30ace46268da',
  '6cf07d15c26501a37dc2b1482e69ba0675c5c93d3bddee6a7c41a82e126046d5',
  '6ec414cf162fe4a2b5aafeca6c1625e129dadc8bb18b47c55fddf68ff6cb6fa3'
]);

// The native match cannot leave staging without the locally provisioned
// source geometry. Verify presence here; the browser still verifies its contents.
export async function requireF4LocalVisualPack(root) {
  try {
    const manifest=join(root,'public','t21-f3g-source','f3l-original-textured.json');
    const info=await stat(manifest);
    if(!info.isFile()||info.size<1)throw Error('empty-or-not-file');
    await access(manifest,constants.R_OK);
  } catch { throw Error('F4_LOCAL_VISUAL_PACK_REQUIRED'); }
}

export async function readPinnedF4LocalTerrain(seedPath) {
  if(typeof seedPath!=='string'||seedPath.length===0)throw Error('F4_TERRAIN_NOT_SELECTED');
  const file = await open(seedPath,'r');
  try {
    const info = await file.stat();
    if(!info.isFile()||info.size<1||info.size>maxBytes)throw Error('F4_TERRAIN_SIZE');
    const bytes=Buffer.alloc(maxBytes+1);
    let offset=0;
    while(offset<bytes.length){
      const {bytesRead}=await file.read(bytes,offset,bytes.length-offset,offset);
      if(!bytesRead)break;
      offset+=bytesRead;
    }
    const seed=bytes.subarray(0,offset);
    if(offset!==info.size||offset>maxBytes||!digests.has(createHash('sha256').update(seed).digest('hex')))
      throw Error('F4_TERRAIN_PIN_MISMATCH');
    return seed;
  } finally { await file.close(); }
}
