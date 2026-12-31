# NoteVane v2.7.0 — verification record (2026-12-31)

The isolated candidate build at commit `af7808e717d112a04d2b2f789861346ba92833fa` was verified before the production release. The application assets in this release are identical to the tested candidate. Tests were performed using Node.js and desktop Chrome, not physical mobile devices.

| Test | Result |
|---|---|
| Deterministic Node.js regression suites | 13/13 passed |
| Browser interaction and storage checks | 15,172 passed, 0 failed |
| Browser responsive coverage | 8 viewport sizes × 12 languages; 180 unique control identifiers |
| Mobile lifecycle and PWA simulations | 455 passed, 0 failed; iPad, iPhone, Android viewport profiles |
| Local feedback report | 192 environment/result combinations |
| Offline cache | 23 resource URLs; simulated eviction and repair |

The tests exercise synthetic audio, simulated lifecycle events and native desktop web APIs. Physical iOS/iPadOS Safari/PWA and Android Chrome/PWA tests, microphone calibration, acoustic latency, commercial-tuner comparisons and field trials remain open; see [device test plan](DEVICE_TEST_PLAN.md). The reported results are not a guarantee of accuracy on every device.

## Reproduce
Run `node tests/run-all.cjs` at repository root. Serve the repository over HTTPS or localhost and run `tests/interactions.html` and `tests/mobile-lifecycle.html` in desktop Chrome. The isolated preview additionally simulated cache eviction without touching production caches.

## 日本語
自動試験13種類、ブラウザ操作15,172項目、モバイル相当のライフサイクル455項目が合格しました。失敗は0件です。物理端末での検証、実際の楽器・マイク、測定器との比較は未実施です。端末別の現場検証には [実機検証手順](DEVICE_TEST_PLAN.md) をご利用ください。

Credit: hiroyaan.
