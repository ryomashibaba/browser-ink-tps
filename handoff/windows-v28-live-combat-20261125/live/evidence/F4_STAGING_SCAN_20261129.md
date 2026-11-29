# STAGING score-scan adjustment — 2026-11-29

Scope: one staging-only scan budget change on the V28 original-stage route. Gameplay rules, physical backing checks, provisional ownership logic, match timer, and active-play scan budget are unchanged.

## Change

During paused `STAGING`, the provisional score scan deadline increased from 12 ms to 20 ms per frame and its cell cap from 8,192 to 32,768. Active-play scanning remains 1,024 cells with a 3 ms deadline.

## Verification

- Production build passed.
- `GameplayInkSystem.F4FloorSupport.test.ts`: 3 tests passed.
- In the same isolated Chrome route, score preparation measured 5,031 ms before the change and 4,423 ms after it (about 12% lower in these runs). An intermediate cell-cap-only change measured 5,161 ms and was removed from the final patch. These are individual runs, so treat the difference as an observed improvement, not a controlled benchmark.
- A 25-second genuine trial completed with real Pointer Lock and ordinary input. Human and CPU shots were observed. Focused visible rAF p95 was 8.3 ms and maximum 74.9 ms; environment variability limits direct comparison with earlier samples.
- CPU phase profile during that trial: seven-CPU update averaged 1.26 ms (peak 8.9 ms). No gameplay-wide CPU changes were indicated by this sample.

## Wall trial note

A separate real-input attempt repainted backed wall cells up through an impact around 3.99 m. Continued contact at about 4.46 m reported opposing-team ownership. The existing stop at that cell is expected until it is genuinely repainted. No wall authority or movement rule was changed, and this run did not establish top transfer.

## Scope and outcome

The change affects only paused staging preparation, so a full 180-second match was not rerun for it. The final integrated build and earlier 180-second/replay evidence remain as previously reported.
