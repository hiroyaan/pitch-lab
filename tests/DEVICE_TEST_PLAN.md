# NoteVane — physical-device validation protocol / 実機検証手順

This is a repeatable test plan, **not a completed physical-device test report**. Use a test preset bank or back up existing presets first. Never submit personal details or recordings.

| Device/browser | Launch modes | Test |
|---|---|---|
| iPhone / iPad, Safari | Browser, home-screen PWA | portrait/landscape; mic permission denial/grant; files/share; lock/resume |
| Android, Chrome | Browser, installed PWA | same checks; offline restart; wake lock |
| Windows/macOS, Chrome/Edge/Safari/Firefox as applicable | Browser/PWA where supported | keyboard and touch; file round-trip; audio output |
| All | Online then airplane mode after “offline ready” | Open app + local-language guide; metronome and chord; reconnect and update |

## Practice trials
1. Tuner: sustain single notes in quiet and noisy conditions. Try written/concert pitch for a B-flat instrument. Do not interpret periodicity confidence as a calibrated accuracy certificate.
2. Metronome: try 60, 120 and 180 BPM with subdivision; verify stable tempo. Lock the screen, restore it, and check whether the metronome resumes or a resume action appears. Explicit Stop all must never resume sound.
3. Harmony: choose a major triad, compare equal temperament and just intonation; mute one chord tone; open that tone's tuner target and return to the same chord.
4. Presets: save to an empty slot, cancel an overwrite, export and import JSON into a test slot. Verify values and file picker. Restore the backed-up settings.
5. Recording: allow the microphone explicitly; record a short self-generated tone, stop, play, save and verify local file. Test interruption. Never upload audio.
6. PWA: install via browser controls; wait for offline readiness; disconnect Internet, restart, try functions without network; reconnect. Browser and OS may evict data or interrupt sound; do not guarantee lock-screen playback.

## Calibrated tuner comparison
Use an independently calibrated frequency source; ideally use a separate calibrated counter/reference instrument. A second phone's tuner is not itself a traceable standard. Use test tones at 55, 110, 220, 440, 880 and 1760 Hz (additional pitches as appropriate); use an independently verified amplitude, fixed distance and orientation, quiet environment, and repeat at least five times. Record measured Hz, response time, absent readings, misidentified octaves, noise conditions, reference uncertainty, device/browser, and analysis mode. Compare the same source concurrently with the chosen commercial tuner when available.

Error in cents = 1200 × log2(measured frequency / reference frequency). Summarize median absolute error, 95th-percentile absolute error, missed readings, octave errors, and worst observed error. Report device-specific results and the calibrated reference uncertainty; do not infer hardware accuracy from the synthetic tests or from a ±1 cent selection threshold.

## 日本語
上記の各項目をiPhone、iPad、Android、PCの実機で確認します。PWAはオンラインで初回起動し、オフライン準備完了後に機内モードで再起動を試します。スリープ復帰は自動復帰・再開表示・全停止後に誤再開しないことを確認します。プリセットはバックアップ後に試験用保存枠で入出力を確認します。
チューナーは校正された周波数源を用い、55、110、220、440、880、1760 Hz等で各5回以上測定します。市販チューナーと同じ基準音を測定し、1200 log2(測定値/基準値) [cent]、検出成功率、中央値、95パーセンタイル、最大誤差、応答時間を記録します。基準器の不確かさや実機・環境条件を明記し、合成信号の試験結果を実機精度と混同しません。
アプリの「動作環境・評価」で確認結果を記録し、内容を確認したうえで任意で共有してください。録音・個人情報を共有しないでください。
