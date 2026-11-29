# F4 final integration evidence — 2026-11-29

Scope: Windows isolated Chrome, local V28 original-stage route, visible foreground window, real Pointer Lock, ordinary WASD/mouse, no synthetic gameplay authority. This report contains aggregate results only; raw trial files and private terrain data are not included.

## Genuine round

- One human plus seven CPUs completed the 180-second round: 179,891 ms observed simulation, `TIME_UP`, tick 10,837. Pointer Lock was observed. The same run verified replay entry and a real replay start.
- CPU combat counters at round end: 1,776 shots, 84 hits, 23 splats and 23 respawns. CPU special tactic runtime recorded 20 admissions and 772 cannon commands.
- Formal source authority remained `[25 solids, 17 PaintSurfaces, 26 NavLinks, 0 Scoreable]`.
- End-of-round score authority returned `HOLD / score-authority-incomplete / winner NONE`. No formal winner is claimed.

## Wall climb

- Actual inked wall contact was admitted into `SWIM_WALL`; measured ascent while holding the normal squid-climb input was approximately 0.98 m.
- Read-only refusal evidence tied the contact to Rapier-backed source geometry and an indexed wall cell. On continued ascent, the next contact cell was unowned; wall hold ended. Subsequent input did not transfer the player onto the top surface.
- Therefore wall climbing is partially functional, while sustained ascent and top transfer remain unverified/failed. No bypass or forced movement was introduced.

## Runtime quality sample

- Focused visible rAF sample during the 180-second trial: 10,228 intervals, 56.86 fps, p50 16.4 ms, p95 37.5 ms, p99 45.9 ms, max 183.4 ms; 1,005 intervals exceeded 33.3 ms.
- Startup readiness reported overlapping timing fields, including app construction 1,496.8 ms, boot-to-app-constructed 1,792.5 ms, additional floor extraction/registration 1,990.6 ms, and score preparation 7,090.8 ms. These are not additive pause measurements. Startup pause and long-frame causality remain unresolved; no speculative broad rewrite was made.

## Build and regression

- `npm run build`: passed.
- `npm test -- --run src/app/UndertowF3SourceTraffic.test.ts`: 4 files, 61 tests passed after repairing outdated patrol-navigation fixtures.
- `npm test -- --run src/player/PlayerController.source-player.test.ts`: 4 files, 53 tests passed.
- `git diff --check`: passed.

## Sharing

- Diagnostic-only wall-refusal tracing was published to the existing Windows handoff branch. It observes physical mapping/refusal details and does not change gameplay authority.
- This evidence is aggregate and excludes raw trial captures and private terrain geometry.
