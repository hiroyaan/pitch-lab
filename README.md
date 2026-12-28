# Pitch Lab — by hiroyaan

[Open Pitch Lab](https://hiroyaan.github.io/pitch-lab/) · **Free online tuner, metronome & harmony trainer** · Version 2.3.0

A browser-based music practice tool for players, teachers, trainers and conductors. No installation or app account required.

- Hybrid YIN/autocorrelation and harmonic-spectrum tuner (20–5,000 Hz nominal algorithm range), four analysis modes, automatic/manual sensitivity, periodicity confidence, external-reference frequency correction, ±1 cent tolerance, adjustable A4, transposing-instrument support and pitch history
- Metronome with multiple beats and subdivisions, tap tempo, reference tones
- Chord training in equal temperament and just intonation, individual chord-tone targets, chord progressions
- Solo, sectional and conductor views; practice and instrument presets
- 12 interface languages and 3 note-naming systems; settings stay on the device

## 12 language guides

| | | |
|---|---|---|
| [日本語](https://hiroyaan.github.io/pitch-lab/guide/ja.html) | [English](https://hiroyaan.github.io/pitch-lab/guide/en.html) | [Deutsch](https://hiroyaan.github.io/pitch-lab/guide/de.html) |
| [Nederlands](https://hiroyaan.github.io/pitch-lab/guide/nl.html) | [Français](https://hiroyaan.github.io/pitch-lab/guide/fr.html) | [Español](https://hiroyaan.github.io/pitch-lab/guide/es.html) |
| [Italiano](https://hiroyaan.github.io/pitch-lab/guide/it.html) | [Português](https://hiroyaan.github.io/pitch-lab/guide/pt.html) | [繁體中文](https://hiroyaan.github.io/pitch-lab/guide/zh-Hant.html) |
| [简体中文](https://hiroyaan.github.io/pitch-lab/guide/zh-Hans.html) | [한국어](https://hiroyaan.github.io/pitch-lab/guide/ko.html) | [ภาษาไทย](https://hiroyaan.github.io/pitch-lab/guide/th.html) |

## Sharing & support

[QR code](https://hiroyaan.github.io/pitch-lab/share-qr.png) · [Release notes](https://hiroyaan.github.io/pitch-lab/guide/en.html#updates) · [Privacy](https://hiroyaan.github.io/pitch-lab/guide/en.html#privacy) · [Feedback and bug reports](https://github.com/hiroyaan/pitch-lab/issues)

Microphone measurements and generated sound are processed on your device. The tuner is designed for single-note practice; performance depends on the device and environment.

**Pitch Lab — by hiroyaan**

## Version 2.3.0 verification

Run the deterministic, dependency-free Node.js tests from the repository root:

```sh
node tests/tuner-engine.cjs
node tests/tuner-runtime.cjs
node tests/locale.cjs
node tests/chord-target.cjs
node tests/service-worker.cjs
```

The tuner tests use generated periodic signals with harmonics, missing fundamentals, DC offsets and seeded noise. They verify the algorithm rather than the accuracy of a physical microphone or audio clock. The confidence percentage measures periodicity, not a calibrated probability of accuracy. Low notes and Precision mode use longer windows; the requested refresh interval is 32–48 ms and actual refresh depends on the device. Quiet sounds are limited by microphone and room noise. Tune one note at a time. Use headphones if playing a reference tone while measuring, and reset the frequency correction when changing the measurement device.

Offline files are installed by the service worker after an online visit; browser storage can be evicted.

## Version 2.3.0 layout

Portrait stacks the practice tools; landscape uses side-by-side measurement/history and controls, including a compact selector on short screens. Basic and environment settings use native disclosures. Resizing retains existing audio and saved settings. The offline cache is refreshed for the new release.

Browser rendering test: open [tests/responsive.html](https://hiroyaan.github.io/pitch-lab/tests/responsive.html) and click **Run responsive tests**. This verifies all seven views across eight representative viewport sizes, the 12 languages at five stress sizes, and layout changes while a synthetic test signal is running. No microphone permission is requested; the service worker has a separate deterministic regression test.
