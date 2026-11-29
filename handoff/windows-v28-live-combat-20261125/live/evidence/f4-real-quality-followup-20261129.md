# F4 real-device quality follow-up — 2026-11-29

## Source boundary

Frozen SOURCE remained 25 solids / 17 PaintSurfaces / 26 NavLinks / 0 Scoreable. Formal winner remained `NONE`. The hidden research HUD patch was already applied once and was not reapplied.

## Build and regression

- `npm run build`: PASS.
- Related regression: 8 suites / 71 tests PASS.
- `git diff --check`: PASS.

## Genuine match and frame evidence

An isolated headful Chrome session used genuine Pointer Lock and CDP keyboard/mouse inputs. The 180-second match reached TIME_UP at tick 10,837 and replay returned to a new round. Total elapsed wall time was 189.1 seconds.

Across 179.9 seconds of visible, focused, pointer-locked rAF observation: 22,252 intervals; p50 8.3 ms, p95 12.5 ms, p99 12.6 ms, maximum 91.7 ms; one interval exceeded 50 ms and none exceeded 100 ms. This does not measure GPU time. Long Animation Frame data attributed 1.16 s and 4.41 s blocks to startup/PlayCanvas/source loading, plus 521 ms around AudioContext creation during the opening-combat instrumentation phase. The first genuine window pointer gesture now initializes WebAudio before later combat interaction, but the 180-second run still contains an opening-phase audio-context block; the startup stall is not fully cleared.

The human travelled 49.37 m planar, including 26.25 m of squid movement, and changed 4.61 m² of floor ink. CPU fired 921 shots, with 893 terrain contacts and 21 actor contacts; no human contact or HP loss was recorded. WebAudio was running at 48 kHz stereo and unmuted; external audibility was not captured. The HUD displayed provisional B, but formal score authority remained incomplete and official winner stayed NONE.

## Wall approach result

The existing wall audit and Recast/Rapier support selected a large 912-cell registered wall; 8 of 16 audited candidates were reachable. Genuine WASD approached to 3.01 m along an approximately 32.46 m supported route, and genuine mouse aim reached about 0.26° yaw / 0.08° pitch residual. The real Rail Charger sight line hit the upper floor about 1.22 m away before the wall. The wall-directed release was withheld by the ray check. No wall-directed WallImpact, PaintEvent, ownership change, or GPU raster was observed, and wall climb/top transfer was not reached.

The initial retry was held while the page was hidden. Disabling native window occlusion and background throttling for the dedicated Chrome instance resolved that hold without taking over physical input: the next 25-second trial began PLAYING with visible, focused, genuine Pointer Lock. It selected the same 912-cell wall via a 32.46 m Recast route and real movement reached 0.65 m from the wall. Aim residual reached 0.12° yaw / 0.28° pitch, but the rail ray still hit the upper floor first, so no wall-directed shot was released. This was not a full match; wall paint, climb, and top transfer remain unverified.

## Shared source and privacy

The three reviewed source changes were applied to the existing `live/src` snapshot without replacing unrelated sources. A selective patch is included for review. The JSON companion contains only anonymized metrics. Raw trial logs, screenshots, local paths, wall coordinates, and private assets were not shared.
