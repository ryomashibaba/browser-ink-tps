import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { F4_LOCAL_PORT, F4_LOCAL_PLAY_PATH, readPinnedF4LocalTerrain, requireF4LocalVisualPack } from './t21-f4-local-terrain.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const host='127.0.0.1';
const usage='npm run play:f4:local -- [--open] [path-to-pinned-terrain.json]';
const args=process.argv.slice(2);
if(args.length===1&&args[0]==='--help'){
  console.log(usage);
  process.exit(0);
}
const fileArgs=args.filter(a=>!a.startsWith('--'));
if(fileArgs.length>1||args.filter(a=>a==='--open').length>1||
   args.some(a=>a.startsWith('--')&&a!=='--open')){
  console.error(usage);
  process.exit(2);
}

let server;
try {
  let candidate=fileArgs[0]??process.env.T21_F4_LOCAL_TERRAIN;
  if(!candidate&&process.platform==='win32'&&process.env.LOCALAPPDATA){
    try{
      candidate=(await readFile(join(process.env.LOCALAPPDATA,'BrowserInkTPS','f4-terrain-path.txt'),'utf8'))
        .replace(/^\uFEFF/,'').trim();
    }catch{/* show the same explicit local-selection instruction below */}
  }
  if(!candidate)throw Error('select-pinned-terrain');
  const seed=resolve(candidate);
  // Research terrain is a file on this computer, not a remote share/URL.
  if(process.platform==='win32'&&seed.startsWith('\\\\'))throw Error('select-pinned-terrain');
  try{await readPinnedF4LocalTerrain(seed);}catch{throw Error('select-pinned-terrain');}

  await requireF4LocalVisualPack(root);
  process.env.T21_F4_LOCAL_TERRAIN=seed;
  process.env.T21_F4_HOME_TARGET=F4_LOCAL_PLAY_PATH;
  const { createServer }=await import('vite');
  server=await createServer({root,server:{host,port:F4_LOCAL_PORT,strictPort:true,open:false}});
  await server.listen();
  const addr=server.httpServer?.address();
  if(!addr||typeof addr==='string'||addr.address!==host||addr.port!==F4_LOCAL_PORT)
    throw Error('loopback-unverified');
  const url='http://'+host+':'+F4_LOCAL_PORT+F4_LOCAL_PLAY_PATH;
  console.log('F4_LOCAL_READY '+url);
  console.log('Windowsローカル研究版。正式な勝敗認定・外部公開なし。終了は Ctrl+C。');
  if(args.includes('--open')){
    // Vite, not a shell string constructed from a user-supplied value.
    server.config.server.open=F4_LOCAL_PLAY_PATH;
    try{server.openBrowser();}catch{console.log('ブラウザで上のURLを開いてください。');}
  }
} catch(error){
  if(server)await server.close().catch(()=>{});
  if(error?.message==='select-pinned-terrain'){
    console.error('F4 HOLD: このPCの検証済み地形JSONを指定してください。');
    console.error(usage);
  }else if(error?.message==='F4_LOCAL_VISUAL_PACK_REQUIRED'){
    console.error('F4 HOLD: F4_LOCAL_VISUAL_PACK_REQUIRED. 検証済みのローカルファイルを public/t21-f3g-source/ に準備してください。');
  }else{
    console.error('F4 HOLD: 127.0.0.1:4176 で起動できません。使用中のポートまたは既存の依存関係を確認してください。');
  }
  process.exitCode=2;
}
