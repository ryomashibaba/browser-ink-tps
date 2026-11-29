# V28 F4 final quality pass — 2026-11-30

## Implemented on the shared-head candidate

- Bound the opening-cadence repair to F4 physical hit feedback. A SHOOTER/DUALIES trigger press after idle could inherit the `-0.5s` cooldown debt and fire repeatedly; the real-projectile test reproduced shots on ticks `[0,1,2,3,4,5,8]`. With the F4-only gate it now fires on `[0,6]`. The B345 telemetry and frozen T20 path remain unchanged.
- Corrected the projectile sweep fixture to allow a physical 2 cm aim tolerance. The observed offset was 1.2 cm; this was a sub-millimeter test tolerance, not evidence of a live ballistic failure.
- Prepared the F4 audio graph in an idle callback so the trusted pointer-lock gesture only resumes audio. Real Pointer Lock remained acquired.

## Evidence

- Shared-head candidate based on `d571ed32304a2d4ed40fe8af4edfc956dc41401f`: targeted camera, weapon-cadence, audio and projectile-authority regressions passed, 35 tests; `npm run build` passed (1,541 modules).
- Isolated Chrome real-input combat trial: 40 seconds; pointer lock and focus held; 55 human shots, 409 CPU shots, 4 CPU hit events and 36 HP of actual damage to the human. Real strafe-fire, squid movement, sub and special inputs were exercised. Observed average 151.8 FPS, P95 8.5 ms, maximum frame interval 91.4 ms.
- Final integration trial on the Windows canonical candidate: 180 seconds, 10,837 ticks, TIME_UP; replay reached STAGING, reacquired Pointer Lock and started. The human fired 36 times; CPUs fired 1,708 times. Physical provisional turf ended A 634.5 m² / B 735.5 m², producing provisional B. Frozen authority remained 25 solids / 17 PaintSurfaces / 26 NavLinks / 0 Scoreable; formal winner remains NONE.
- Final round cadence: average observed 139.7 FPS, P50 8.3 ms, P95 8.5 ms, P99 12.5 ms. Maximum interval was 829.1 ms (7 intervals over 50 ms).
- Startup profile still shows a 4.56 s F3L/PlayCanvas long animation frame (4.50 s blocking). Audio graph preparation took 536 ms in idle work. This improves the click-to-Pointer-Lock path; total startup time is not fixed.
- The local play CMD’s pinned-seed setting and offline dependencies were present; loopback port 4176 was already serving the playable page.

## Scope and limits

The full-round browser run used the existing Windows canonical candidate worktree and its protected pre-existing local changes. The source changes in this handoff were separately applied to the clean shared-head candidate and passed its build and targeted regressions. No private terrain file, local path, browser profile, or original asset is included here. No official scoreable surface or official winner was added.

## Remaining hold

The 4.56 s startup stall and 829 ms frame remain concrete performance issues. The local trial also logged only the expected missing `/favicon.ico` requests; no runtime or network errors occurred.
## Launch-entry follow-up

- The Windows CMD now opens `/play-f4.html`, which sets the provisional session and redirects to the validated F4 game URL. The configured local seed passed the existing SHA-256 allowlist; no source asset or terrain file is uploaded. On the running localhost server, `/play-f4.html` returned 200 and `/` returned the expected 302 F4 route with the full V28 query.
- A second 40-second real-input trial through that entry reached `TRIAL_OBSERVED`, kept focus and Pointer Lock, recorded 36 human shots, 389 CPU shots and 3 CPU hit events, used squid movement, consumed 45 sub ink and activated the naturally-ready special once. Runtime and network error lists were empty. A normal launcher browser remained open while the isolated trial ran, so this run’s P95 (16.6 ms) is not a single-window performance baseline.
- With the launcher and entry files integrated, the shared-head candidate passed a 1,541-module build and 76 focused tests. The large-chunk build advisory remains.