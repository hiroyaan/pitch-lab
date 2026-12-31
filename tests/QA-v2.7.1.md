# NoteVane v2.7.1 — release verification (2026-12-31 JST)

Verified the exact staged app and guide files before moving them to the public root, using a separate service-worker cache scope. No microphone audio or evaluations were transmitted.

| Test | Result |
|---|---|
| Node.js deterministic regression (node tests/run-all.cjs) | 13/13 suites passed |
| Chord targets | 2,424 oscillator targets; existing tuning/transposition retained |
| Localization | 12 languages × 3 note naming systems; 43,632 chord-note labels; 519 translation entries |
| Practice presets | 240 default-assignment cases, 150,000 routing combinations; 42 invalid schemas rejected |
| Browser interactions | 15,466 checks passed, zero failures; 183 unique controls, eight layouts, 12 languages |
| Browser mobile lifecycle | 386 checks passed, zero failures; simulated iPad/iPhone/Android viewport and OS interruption scenarios in desktop Chrome |
| Feedback | Optional context and five-point usability; exact local TXT content, filename, MIME type, copy fallback, download failure handling; actual Chrome download event confirmed |
| Service worker | 24 offline resources (including JPEG plus PNG), cache readiness, eviction repair, scoped isolation, query normalization; visible ready state in Chrome |
| Public guides | 12 corresponding canonical URLs, 144 reciprocal hreflang links, locally cached JPEG/PNG and QR, localized quick trial; truthful structured data |

Tuner-engine results use synthetic signals, not calibrated physical microphones. The source-use policy, URLs, saved settings and account-free use remain unchanged. Real iOS/Android hardware, native OS lock screen, and physical microphone accuracy require independent tests. A new evaluation report is self-reported and not a calibration certificate. No fabricated review, usage statistic, aggregate rating or analytics tracker is included.
