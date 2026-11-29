# F4 final quality pass — 2026-11-29

Research source: `bd54fe7de3669f1a1864bde3a0df0d7d563bc09c`.

## Source changes

- Verified `f4-live-wall-stance-visibility.patch` against blob `23d4ebc0d6412bb48121eb52292ac2abfa42ad64` and applied it once to the canonical working source.
- The already applied hidden research HUD change was not reapplied to the canonical source; its existing source delta was reconciled into this shared snapshot.
- Added read-only locomotion state, wall surface ID, and ink relation to the existing live motion evidence for climb diagnosis.

## Verified

- Production build passed (`tsc -b && vite build`).
- Related player, navigation, paint, and projectile regressions passed: 4 files, 67 tests.
- A separate source traffic suite run had 3 failures in legacy `Object.create` fixtures that omit the initialized patrol-navigation member; the remaining 16 tests passed. No traffic behavior change was made in this pass.
- Two 180-second isolated Chrome/CDP matches reached TIME_UP and replay. Formal authority remained `25/17/26/0`; displayed provisional winner is not an official result.
- A 180-second combat run recorded 1,532 CPU shots, 87 CPU contacts, 22 CPU splats/respawns, and 120 human HP loss over 2 human contacts. This is natural combat evidence; no hit or score was injected.
- Continuous visible/focused rAF observation covered 179.9 seconds: p50 12.5 ms, p95 16.8 ms, p99 20.9 ms, max 233.3 ms, 15 intervals over 50 ms and 1 over 100 ms. The maximum coincided with a natural special input; its LoAF had zero blocking time and a 16.8 ms PlayCanvas callback. A separate 25-second no-special match peaked at 75 ms. The 91.7 ms prior result is therefore not treated as preserved.
- Startup remains a separate problem: the observed full run had a 5.5-second PRE_MATCH_ACTIVE long animation frame (about 5.47 seconds blocking), with F3L terrain preview and PlayCanvas work attributed. AudioContext was running at 48 kHz stereo after trusted user activation. Startup stall was not improved in this pass.
- Three genuine Rail Charger shots hit registered 660-cell walls at an actual camera ray. Raster evidence recorded 184, 186, and 218 newly changed cells across the successful paint trials. A local before/after GPU view showed the wall ink display change. No image or raw trial log is included in this share.
- The climb attempt did not attach: while moving against the painted wall, observed locomotion stayed `SQUID_DRY`, wall surface stayed `-`, and ink relation was `NEUTRAL`. Top transfer is unverified. The read-only evidence fields were added to make the failure concrete; no artificial contact or climb was used.

## HOLD / limits

- One elevated aim experiment exceeded the camera pitch limit and was held before firing. Two pre-contact retries ended with ordinary start/focus/pointer-lock gates; they did not produce gameplay evidence.
- CPU targeting and frame pacing need further work. The long special-phase frame is not yet attributed to a specific main-thread task.
- No startup refactor or climb mechanics change was made without a proven safe root-cause fix.
- No formal SOURCE boundary, original assets, private material, or local uncommitted state was changed or included.

Evidence is anonymized. Exact local coordinates, actor IDs, screenshots, profiles, and raw trial captures remain in the private Windows worktree.
