# V28 final quality delta — 2026-11-30

## Scope and identity

- Windows canonical working tree was tested at local source HEAD `b2e41bde14bc744231e4c16fd9300ce3db49f244`; this is distinct from this shared candidate branch.
- Shared branch candidate is based exactly on published `handoff/windows-v28-live-combat-20261125` HEAD `695dcc955b48241621ad3a29e36b411aa6db5b1c`.
- No formal SOURCE, winner, PRIVATE original terrain, or user files were changed or included.

## Floor score scan

- A one-run comparison covered 276,657 active exact F4 floor cells. The legacy Rapier physical backing rejected 72 cells; the experimental exact whole-mesh shortcut rejected none. The shortcut was removed because equivalence failed and the measured all-cell comparison took only 356.3 ms.
- Retained change only indexes cells whose immutable `flagsGrid` marks them Paintable and not Wall, then preserves the existing per-cell backing check. `PaintSurface` initializes inactive footprint cells to flags value zero; the existing sparse regression also covers a masked raster with one active cell.
- Regression in this shared snapshot: `GameplayInkSystem.F4FloorSupport.test.ts`, 4/4 passed; fixtures confirm existing backing checks and masked-raster sparse scans. The minimum additional source dependency needed by this snapshot's fixture is `src/stage/StageFootprint.ts`.
- No isolated before/after startup timing was collected for the sparse scan; the change removes masked raster cells from the repeated score-scan budget without weakening physical proof.

## Real input spot checks (local candidate only)

- Isolated Chrome with genuine Pointer Lock and trusted CDP input; the 40-second close-approach round recorded 35 human main shots, 3 human projectile-to-CPU contacts, 5 CPU hits, 1 splat and 72 HP loss. The player remained alive at 28 HP.
- W+Shift recorded 59.07 m planar travel with squid movement; F reduced ink from 100 to 55; G activated the naturally charged Chariot special. No resource or actor state was injected.
- After the camera threshold change, a separate 40-second round recorded 55 human main shots, 4 human projectile-to-CPU contacts and 5 CPU hits; the player remained at 100 HP. Adaptive shoulder selection switched once with 0.992 m measured alternate-ray advantage, then ended with `geometryClipped=false` and a 6.44 m camera arm.
- A separate 25-second far-range sample had 0 human projectile contacts at a 77 m target range; it is not treated as evidence of an aiming failure. The close-approach contacts at 30-33 m confirm the actual projectile path can connect.
- Focused pointer-locked frame observations after the camera change: P95 12.5 ms, maximum 116.7 ms. One 107.9 ms long animation frame was attributed to PlayCanvas; this does not identify the OS/GPU cause.
- Wall attempt stopped at the read-only route gate: no connected Recast route with Rapier support. No wall shot or climb was claimed. This is inconclusive for top transfer and does not classify the normal unpainted-wall gate as a defect.

## Validation and remaining work

- Canonical local `npm run build` passed (1,586 modules; existing large-chunk warning remains). After the camera threshold change, its focused shoulder policy and camera combat suites passed 18/18.
- Local projectile and weapon regressions passed 201/201 across 20 files. Two old object-based fixtures were updated to initialize the current physics and F4 evidence fields; the production authority code was unchanged by those fixture edits.
- Shared candidate floor regression passed 4/4, camera policy regression 6/6, and its full build passed (1,541 modules; existing large-chunk warning). The projectile fixture tests remain validated in the canonical tree only; the nested shared snapshot omits required config and shared-special modules, so those test files were not copied. Tests reused existing dependencies through a temporary junction; no package installation.
- Final isolated local-candidate 180-second match reached TIME_UP at tick 10,837; replay returned to STAGING and restarted under real Pointer Lock at tick 38. SOURCE authority remained 25/17/26/0. The F4 provisional score finalized B; formal winner remains NONE.
- That final long gate recorded only one human shot; human-active short trials separately recorded 55 shots and 4 CPU contacts. Long-run focused rAF P95 was 20.9 ms and maximum 550 ms. The largest matching Long Animation Frame was 581.7 ms with blocking duration 0 ms and about 38 ms of PlayCanvas callback time, so its cause remains unresolved. Startup still showed a 5.8 s main animation frame.
- Remaining: broaden live weapon/sub/special confirmation beyond the human Needle/Snap Bomb/Chariot paths; Ultra Shot occurred in CPU special activity; top transfer still lacks a supported connected Recast/Rapier wall route; investigate the repeatable render/GPU/OS stall only if a low-cost source-backed reproduction is available.