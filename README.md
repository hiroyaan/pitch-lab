# NoteVane

[Open NoteVane](https://hiroyaan.github.io/pitch-lab/) · **Free Tuner, Metronome & Harmony Trainer** · Version 3.1.0

**Read the sound. Find your harmony.**  
音を読み、響きを合わせる。

A browser-based music practice tool for players, teachers, trainers and conductors. No installation or app account required.

- Hybrid YIN/autocorrelation and harmonic-spectrum tuner (20–5,000 Hz nominal algorithm range), four analysis modes, automatic/manual sensitivity, periodicity confidence, external-reference frequency correction, ±1 cent tolerance, adjustable A4, transposing-instrument support and pitch history
- Metronome with multiple beats and subdivisions, tap tempo, reference tones
- Chord training in equal temperament and just intonation, individual chord-tone targets, chord progressions
- Solo, sectional and conductor views; practice and instrument presets
- 12 interface languages and 3 note-naming systems; settings stay on the device

## v3.1.0 (2027-01-01)
- Concert-pitch instrument range assistance: octave-shift the entire voicing without altering intervals or inversion, or keep it and inspect warnings. Natural SF2 playback requires a calibrated key for each voice; older registrations are read without changing IDs.
- Progression intonation: equal-tempered roots (legacy), a first-root 5-limit anchor, or adaptive common-tone tuning (±35 cents, resets per loop). Equal-tempered steps stay equal-tempered.
- Progressions and metronome share an AudioContext beat grid; look-ahead scheduling and frame-timed SF2 note-on/tuning. Tempo or meter changes restart the current chord on the new grid. Envelopes, recorded attacks and device latency are not zero.
- Existing v1 preset backups remain importable; missing new options use legacy defaults.

## v3.0.1 (2027-01-01)

- Natural-mode pitch calibration analyses stable sustained regions using a windowed FFT, with fallback for short/decaying samples. SF2 calibration is performed per MIDI key within the supported analysis range; existing registrations are lazily re-calibrated without changing IDs or preset references.
- Optional Wind SF2 Collection v1.1.0 adds actual CC0 alto and baritone sax recordings. A direct link is available in Manage custom instruments. No automatic downloads.

## v3.0.0 (2027-01-01)

- Register local user instruments from SF2 SoundFont banks or isolated pitched audio files. Choose bank/program, velocity, and natural or pitch-stable playback; all chord voices share the selected instrument. Stable mode requires permission to process the source.
- Natural SF2 uses native note zones and envelopes with effects disabled; stable mode uses calibrated note anchors and sustained harmonic cycles. Native source sounds may naturally decay or vary in pitch. Audio never leaves the browser.
- IndexedDB stores user instruments on the device; up to 20 registered tones, 64 MiB per SF2, 256 MiB total. Preset JSON stores references, not audio; matching sound files and settings can be re-registered on another device. Browser storage may be evicted.
- Existing 17 built-in tones, chord inversions, voicing, just intonation, 12 languages, PWA and older presets retained. See the localized guides for limits and instructions.
- [Third-party audio engine notices](custom/credits.html). User-supplied audio is not bundled or redistributed.

## v2.7.1 (2026-12-31)

- Five-minute rehearsal trial in every localized guide; shareable JPEG alongside original PNG/QR.
- Optional practice context and ease-of-use rating in the voluntary local feedback report; save as TXT, copy, or submit manually. No login is needed to save or copy. No data is automatically transmitted.
- Localized guide WebPage structured data; stable canonical URL and 12 reciprocal language links. External search visibility is not guaranteed.
- Existing music functions, local settings, responsive layout, 12 languages, offline PWA, source-use policy are retained.
- [Release verification: 13 suites, 15,466 browser checks, 386 simulated mobile checks](tests/QA-v2.7.1.md). Physical device tests remain necessary.

## v2.7.0 (2026-12-31)

- Local, voluntary environment and rehearsal evaluation report, without identifiers, audio, settings or automatic submission. Copy only after checking; the GitHub issue form is optional and public.
- Localized introduction copy and share/try sections in all 12 guides. Search descriptions and structured data recognize the former name Pitch Lab; the canonical URL remains unchanged.
- [Outreach materials and privacy-minded monitoring](PROMOTION.md), [Physical-device validation protocol](tests/DEVICE_TEST_PLAN.md), bilingual issue templates. No external trackers or advertising.
- Run every deterministic regression with `node tests/run-all.cjs` and browser regression with `tests/interactions.html` and `tests/mobile-lifecycle.html`. Real iOS/Android lock-screen behavior and hardware accuracy still require physical devices.

## Source and use policy / 利用方針

NoteVane is free to use as a web app. Source code is publicly viewable; no additional license for modification or redistribution is granted at this time. Applicable GitHub terms remain in effect. No third-party tracking or account registration is required.

## v2.6.2 (2026-12-31)

Removed the A4 quick-select buttons for a simpler layout. A4 remains adjustable via the numeric input and ±1 Hz buttons; saved presets are unchanged.

## v2.6.1 (2026-12-31)

Six A4 quick-select buttons: 438, 439, 440, 441, 442 and 443 Hz. The existing manual range and saved presets are unchanged.

## v2.6.0 (2026-12-31)

NoteVane is the new name of the app, with a new wind-vane and note icon. Auto Reference Tone replaces the previous display label. Existing URL, practice features, presets, settings and offline/PWA support are retained.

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

**NoteVane**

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

Browser rendering test: open [tests/responsive.html](https://hiroyaan.github.io/pitch-lab/tests/responsive.html) and click **Run responsive tests**. This verifies all eight views across eight representative viewport sizes, the 12 languages at five stress sizes, and layout changes while a synthetic test signal is running. No microphone permission is requested; the service worker has a separate deterministic regression test.

## Version 2.4.0: harmony lab and local recording

Virtual keyboard (up to 12 selected notes, 1 or 2 displayed octaves, concert pitch), independent voice detuning (±100 cents in presets; ±170 cents in the keyboard, including imported pure offsets) and level in chords and keyboard, interval beat exploration (unison, thirds, fourth, fifth, octave), and microphone recording/playback with downloadable local files. Recording requires MediaRecorder and explicit microphone permission; up to six clips and approx. 96 MiB total, 15 minutes each, kept for the current page only. Formats depend on the browser (WebM, MP4/M4A or Ogg). No audio is uploaded. Existing Auto Reference Tone remains available in Reference tone. All Stop also stops the new tone sources, recording and playback. Individual chord settings are stored in chord and practice presets; changing chord root/type/octave resets voice adjustments.

Run `node tests/studio.cjs` for the voice, beat, virtual-keyboard, recording lifecycle and Auto Reference Tone regression tests. The browser regression also uses a generated MediaStream to verify local MediaRecorder and playback; it does not request a real microphone.

## Version 2.4.1: one-touch Auto Reference Tone

Press Auto Reference Tone to automatically start microphone acquisition when needed. Stopping Auto Reference Tone releases only its own acquisition; an independently running or pending tuner microphone is preserved. Permission denial, cancellation, view changes, track end and Stop All release the relevant resources. The deliberate synthetic tuner test mode stays available. Microphone input and recordings remain local to the device.

Run `node tests/soundback.cjs` for the acquisition and ownership regression tests.

## Version 2.4.2: direct virtual keyboard gestures

Swipe or drag the keyboard left for higher octaves or right for lower octaves, or use horizontal scrolling (Shift+wheel) and the arrow buttons. Pinch in with two fingers for two octaves, pinch out for one; the 1 OCT and 2 OCT buttons are an accessible alternative. The initial span adapts to orientation until explicitly chosen. The displayed octave or span never changes selected pitches or their sound. A vertical page scroll, drag, or cancelled pointer cannot toggle a key. Existing keyboard selection, chord import, independent pitch/level adjustment and 12-note capacity are preserved.

Run `node tests/keyboard-gestures.cjs` for the deterministic gesture regression.

## Version 2.4.3: interaction and preset reliability

- Retain instrument selection and restore the selected preset slot/name; legacy preset records remain readable.
- Keep active forms open across viewport changes and avoid dock overlap in mobile portrait; preserve unsaved name when storage fails.
- Guard numeric reads during editing, persist chord voice selection (including all muted), and repair chord-target return history.
- Run the existing Node regression suite and open `tests/interactions.html` for preset storage, validation, responsive hit tests and functional interaction checks; the test backs up and restores the practice data. Run in a separate browser profile when possible.

## Version 2.5.0: practice preset management

- Four saved-slot cards show instrument, A4, BPM, meter, chord and tuning system.
- Review old and new values before overwriting; cancel preserves both stored settings and the current draft.
- The status reports whether the selected slot is empty, matches saved settings, or has unsaved changes.
- Export a local JSON backup of saved slots (`format: pitch-lab-presets`, schema `version: 1`, four `slots`). No recordings, device microphone correction or unsaved edits are exported.
- Import validates the complete file (maximum 256 KiB) before previewing it. Confirm to write the bank once; null slots preserve existing slots. Import does not activate the settings—use Load.
- Existing v2.4.3 presets remain readable. Write failures and detected conflicting updates do not overwrite saved data. JSON files stay on the user's device.

Run `node tests/preset.cjs` and the full existing Node suite. The browser test at `tests/interactions.html` adds overwrite, cancel, export, import, dirty-state, storage-denial and multi-language/viewport dialog checks. Test in a dedicated browser profile.

## Version 2.5.1: choose preset destinations

- Every ordinary save opens a destination chooser. Empty slots are suggested when the selected slot is already occupied. Choose a different number to save a copy while retaining the original.
- For JSON imports, matching empty slots are reserved first, then other available slots are suggested without duplicates. When there is no empty slot, that incoming preset defaults to Skip. Change any of the four destination choices, or skip individual entries.
- Duplicate destinations and an all-skipped plan cannot commit. A separate final review shows the exact occupied destinations and their replacement data; return to change choices or cancel without writing anything. Every successful plan writes the same four-slot saved bank atomically.
- Import accepts files from Files providers without relying on a filename or MIME filter; strict JSON validation and the 256 KiB limit are unchanged. FileReader is a fallback when Blob.text is unavailable. Export uses a user-triggered download, with an additional native Share / save file action when the browser supports sharing JSON files. The destination of the downloaded/shared file is controlled by the OS.
- The backup schema remains version 1, compatible with v2.5.0. Existing storage keys and offline resources remain unchanged; cache version is updated.

Run `node tests/preset.cjs` for exhaustive routing cases, and `tests/interactions.html` for browser regression including six representative iPad-size viewports, JSON round-trip and FileReader fallback. Native file sharing is tested with a simulated API; physical iPadOS/Safari and the OS Files picker require device testing.

## Version 2.5.2: keep screen on and resume after interruption

- The shared Keep screen on control appears in the header and between Large display and Stop all in the practice dock. Both controls show the same active, pending, failed or unsupported state. A released lock is requested again on return when still enabled.
- Practice audio resumes after browser/OS suspension when permitted. The metronome preserves BPM, meter and subdivision, discards missed clicks, and starts a fresh measure if its clock was interrupted. A closed output context is rebuilt for currently active sounds.
- When automatic resume is blocked, the resume control provides a direct user gesture. A microphone whose track ended must be started again; no new permission is requested automatically. Explicit Stop all, actual page exit and a fresh reload never restart audio.
- Rehearsal continuation during device lock/backgrounding is not guaranteed by browsers or operating systems. Use Keep screen on during rehearsals; the battery/OS may still override it.
- Run `node tests/lifecycle.cjs` and `tests/interactions.html` for scheduler, wake-lock lifecycle, real Web Audio suspend/resume, closed-context recovery, and multi-language responsive tests. Native screen lock and hardware playback/input behavior require testing on actual devices.

## Version 2.5.3: PWA installation, offline readiness and mobile recovery

- Platform-specific install guidance; native Chromium installation prompt when available, manual Safari Home Screen instructions, installed-display detection and iOS 180px touch icon.
- The active service worker checks all 23 cached resources before reporting offline readiness. Missing resources can be repaired when online. Release metadata detects newer versions; updates never reload automatically, are blocked during recording, and require explicit confirmation.
- A bounded resume retry cycle and audio clock watchdog recover delayed or falsely-running contexts. If restart fails, recreate the output context without leaving old audio connected, and reconnect the existing live microphone stream without requesting a new permission. Never revive stopped input or playback.
- Test `node tests/pwa.cjs`, `node tests/mobile-recovery.cjs`, `node tests/service-worker.cjs`, all other Node tests, `tests/interactions.html`, and `tests/mobile-lifecycle.html`. Mobile viewport tests use native desktop Chrome audio and synthetic input with simulated mobile OS interruption and installation events. Actual iOS/iPadOS/Android installation, lock, output hardware and offline behaviour require physical device tests.

## Optional SoundFont collection

[NoteVane Wind SF2 Collection v1.1.0](https://hiroyaan.github.io/pitch-lab/soundfonts/) — 13 optional CC0 instrument banks for custom sound registration. Download the instruments you need; no automatic downloads or app modification.
