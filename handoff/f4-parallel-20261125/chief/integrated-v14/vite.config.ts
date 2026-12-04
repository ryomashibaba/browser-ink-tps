import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { F4_LOCAL_PORT, F4_LOCAL_PLAY_PATH, readPinnedF4LocalTerrain } from './scripts/t21-f4-local-terrain.mjs';

export default defineConfig({
  plugins: [{
    name: 't21-f4-local-original-terrain',
    configureServer(server) {
      // T21_F4_4176_HOME_V1: research-only loopback home, never production.
      // Root redirects to the ONE F4 target supplied by the validated launcher.
      // An unconfigured port 4176 must not silently display the old T20 lab.
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' || req.url !== '/' ||
            req.socket.localPort !== F4_LOCAL_PORT) return next();
        const localHost = ['127.0.0.1:4176', 'localhost:4176', '[::1]:4176']
          .includes(req.headers.host ?? '');
        const localSocket = ['127.0.0.1', '::1', '::ffff:127.0.0.1']
          .includes(req.socket.remoteAddress ?? '');
        if (!localHost || !localSocket) {
          res.statusCode = 404;
          res.end();
          return;
        }
        const seedPath = process.env.T21_F4_LOCAL_TERRAIN;
        const home = process.env.T21_F4_HOME_TARGET;
        const requiredHome: Record<string, string> = {
          t21Play: 'preview', t21QaDrive: 'source',
          t21W10B183: 'firstDropPlay', t21W10B192: 'humanCombat',
          t21W10B203: 'fullRound', t21W10B441: 'sourceFrontline',
          t21W10B448: 'realA3Front', t21F4Central: 'research',
          t21F4Terrain: 'original', t21F4Trimesh: 'full'
        };
        const params = home?.startsWith('/?') && home.length <= 600 &&
          !home.includes('#') ? new URLSearchParams(home.slice(2)) : null;
        const permitted = home === F4_LOCAL_PLAY_PATH ||
          (params?.size === Object.keys(requiredHome).length &&
          Object.entries(requiredHome).every(([key, value]) =>
            params.getAll(key).length === 1 && params.get(key) === value));
        let ready = !!seedPath && !!permitted;
        if (ready) {
          try { await readPinnedF4LocalTerrain(seedPath); }
          catch { ready = false; }
        }
        res.setHeader('Cache-Control', 'no-store');
        if (!ready) {
          res.statusCode = 503;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end('F4 HOLD: verified local terrain/launcher not configured.\nRun npm run play:f4:local in this checkout with a pinned local JSON.\nNo source or game state was changed.');
          return;
        }
        res.statusCode = 302;
        res.setHeader('Location', home!);
        res.end();
      });
      const seedPath = process.env.T21_F4_LOCAL_TERRAIN;
      if (!seedPath) return;
      server.middlewares.use('/__t21-f4-original-terrain', async (req, res) => {
        const localSocket = ['127.0.0.1', '::1', '::ffff:127.0.0.1']
          .includes(req.socket.remoteAddress ?? '');
        const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/
          .test(req.headers.host ?? '');
        if (!localSocket || !localHost || req.method !== 'GET' ||
            req.headers['sec-fetch-site'] !== 'same-origin') {
          res.statusCode = 404;
          res.end();
          return;
        }
        try {
          const seed = await readPinnedF4LocalTerrain(seedPath);
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(seed);
        } catch {
          res.statusCode = 404;
          res.end();
        }
      });
    }
  }],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        sourcePlay: fileURLToPath(new URL('./play-source.html', import.meta.url))
      }
    }
  },
  optimizeDeps: {
    exclude: ['recast-navigation']
  }
});
