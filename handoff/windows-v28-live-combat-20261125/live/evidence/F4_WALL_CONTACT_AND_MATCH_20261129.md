# F4 wall contact and live match evidence — 2026-11-29

## Scope and source boundary

- V28 only; no stage replacement or V29 work.
- Frozen formal SOURCE boundary remained 25 solids, 17 PaintSurfaces, 26 NavLinks, 0 Scoreable; formal winner remained `NONE`.
- The exact wall patch received from the chief was checked by blob SHA `ce7bd5c202068d75cf0d2ef93f3577c6a9fe1d9f` and applied once to the Windows canonical source. It is integrated here under `live/` as a follow-up to shared HEAD `458c51f3e06ad2aa7504a9f96193204b0288508b`.

## Wall witness and implementation

Observed contact: `[-4.664796276249154, 1.5252505359645019, 19.766006906829716]`; normal `[0.44018998742103577, 0, 0.8979047536849976]`.

Source trace identified `Fld_Temple01_FloorLine00`, triangle 3836, at distance `4.501725037187043e-7`. The candidate was source geometry, not an invented wall. Runtime preparation reported one witness candidate, selected surface `F4ProvisionalWall:0.44:0:0.898:15.695:-18:0`, and `cellBacked=true`. Registration was observed. The implementation admits only the exact source-triangle witness cell and still requires its exact Rapier backing point; other wall cells retain the five-point physical backing gate. It does not grant paintability to the material generally.

Live weapon-to-raster completion is **not verified**. In the scheduled full match there was one wall contact, but it was at another point (`[0.189, 7.504, 57.813]`), had `surfaceId=null`, and wall raster changes remained zero. Subsequent aimed trials did not bring the target into real weapon reach by ordinary movement. No artificial contact or paint was injected.

## Genuine 180-second match

Scheduled inputs used the isolated Chrome/CDP harness and real pointer lock. The complete 10,800-tick interval reached `TIME_UP` at tick 10,837, then the replay flow returned to a fresh round at tick 38. Trial record: local `work/f4-real-trials/f4-real-trial-QclcB7/trial.json`.

- Provisional HUD result: A 9.3805%, B 12.6352%, displayed B win. This is not formal score certification or an official winner.
- Seven CPUs: 1,798 shots, 93 hits, 23 splats, 22 respawns; 26 target ticks and 42 local combat attempts.
- Human: 794 floor cells painted (12.40625 m²), 7.33 m movement, 481 squid-input ticks and 21.14 m squid movement. No ink recovery was observed in this trial.
- Space input produced a measured body-height change from 0.895 m to 1.992 m.
- With the naturally filled 210/210 gauge, G activated `ultraShot`; the gauge then reset and the activation counter became 1. A later special event recorded 100 confirmed HP damage.
- Sampled FPS: 71.4, 142.0, 143.9; queued render work was 0 at the samples. These are samples, not a percentile or a sustained performance guarantee.
- Audio playback was not captured or independently verified.

## Local QA

Canonical Windows source build passed with `npm run build`; targeted suites passed 8 files / 58 tests; `git diff --check` passed. The isolated `live/` snapshot also built successfully with `npm run build` (Vite's large-chunk warning remains). Its wall candidate test passed 7/7, while `GameplayInkSystem.F4FloorSupport.test.ts` failed to load because `src/stage/StageFootprint` is absent in that snapshot; the target suite therefore remains incomplete there. Do not treat the export snapshot tests as all passing.

## HOLD / next work

The specific wall still lacks an observed path from the real weapon contact through PaintEvent, owner change, and GPU-visible raster. Keep the witness-cell gate, and resume a real approach/shot with verified reach and contact, then trace ownership and GPU output. Improve/retest ink recovery, CPU encounter consistency, audio, and sampled long-run frame quality before calling the build stable. Preserve the formal SOURCE boundary and do not treat the provisional HUD result as official scoring.
