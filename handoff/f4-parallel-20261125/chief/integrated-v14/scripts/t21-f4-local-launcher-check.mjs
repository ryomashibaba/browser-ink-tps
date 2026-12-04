import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { test } from 'node:test';
import { F4_LOCAL_PORT, F4_LOCAL_PLAY_PATH, readPinnedF4LocalTerrain, requireF4LocalVisualPack } from './t21-f4-local-terrain.mjs';

const run=promisify(execFile);
const launcher=fileURLToPath(new URL('./t21-f4-play-local.mjs',import.meta.url));

test('local F4 entry is the existing pinned 4176 research route',async()=>{
  assert.equal(F4_LOCAL_PORT,4176);
  assert.equal(F4_LOCAL_PLAY_PATH,'/play-f4.html');
  const {stdout}=await run(process.execPath,[launcher,'--help']);
  assert.match(stdout,/npm run play:f4:local/);
  assert.doesNotMatch(stdout,/F4_LOCAL_READY/);
  await assert.rejects(run(process.execPath,[launcher,'--host','0.0.0.0']),error=>
    error.code===2&&!error.stdout.includes('F4_LOCAL_READY'));
});

test('missing, unpinned and oversized terrain never start a listening launcher',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'ink-tps-launcher-test-'));
  const fake=join(dir,'DO_NOT_ECHO_PRIVATE_HINT.json');
  const big=join(dir,'large-not-approved.json');
  t.after(async()=>{await Promise.all([fake,big].map(p=>rm(p,{force:true})));await rmdir(dir);});
  await writeFile(fake,'{"synthetic":true}\n');
  await writeFile(big,Buffer.alloc(48*1024+1));
  await assert.rejects(readPinnedF4LocalTerrain(),{message:'F4_TERRAIN_NOT_SELECTED'});
  await assert.rejects(readPinnedF4LocalTerrain(fake),{message:'F4_TERRAIN_PIN_MISMATCH'});
  await assert.rejects(readPinnedF4LocalTerrain(big),{message:'F4_TERRAIN_SIZE'});
  await assert.rejects(run(process.execPath,[launcher,fake]),error=>
    error.code===2&&!error.stdout.includes('F4_LOCAL_READY')&&
    error.stderr.includes('F4 HOLD')&&!error.stderr.includes(fake));
});

test('local visual pack preflight distinguishes absent or empty manifests without leaking paths',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'ink-tps-visual-pack-test-'));
  const pub=join(dir,'public'), source=join(pub,'t21-f3g-source');
  const manifest=join(source,'f3l-original-textured.json');
  t.after(async()=>{
    await rm(manifest,{force:true});
    for(const path of [source,pub,dir])await rmdir(path).catch(error=>{if(error.code!=='ENOENT')throw error;});
  });
  await assert.rejects(requireF4LocalVisualPack(dir),{message:'F4_LOCAL_VISUAL_PACK_REQUIRED'});
  await mkdir(source,{recursive:true});
  await writeFile(manifest,'');
  await assert.rejects(requireF4LocalVisualPack(dir),{message:'F4_LOCAL_VISUAL_PACK_REQUIRED'});
  // Mere presence is not trust: the normal browser loader still audits it.
  await writeFile(manifest,'{}');
  await requireF4LocalVisualPack(dir);
});
