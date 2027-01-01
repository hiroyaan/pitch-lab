# NoteVane Wind SF2 Collection v1.0.0

吹奏楽・和音練習向け、実録音ベースの任意追加音源。NoteVane v3.0.0 のユーザー独自音源として、必要な楽器だけ登録してください。標準アプリの音源を置き換えるものではありません。

## 登録方法 / Installation
1. ZIPを展開し、必要な楽器の .sf2 を取り出します。
2. NoteVane (https://hiroyaan.github.io/pitch-lab/) → 和音練習 → 独自音源管理を開きます。
3. SF2 を一つ選択し、権利確認に同意して「音源を確認」。楽器プリセットを選びます。
4. 音程安定モード（純正律・うなりの練習に推奨）または自然音モード（録音の質感を重視）を選び、登録します。
5. 「音色」から登録済み音源を選択。各楽器の対応実音域内でお使いください。
6. 端末内に保存されます。オフライン利用にはアプリ自体のオフライン準備が必要です。ブラウザのデータ削除に備え、元のSF2も保管してください。

Extract the ZIP, open Harmony Training → Custom sound manager, select one SF2 file, confirm the rights and inspect, select its patch, choose Stable pitch (recommended for just-intonation practice) or Natural sound, and register. Select the instrument from the tone menu. The indicated range is in concert pitch, not transposing notation. Keep the original file for restoration. The app itself must be prepared for offline use.

## Sample processing / 音源加工
- Source: isolated sustained real-instrument recordings, not recordings of musical compositions.
- Mono signed 16-bit PCM; sample rate close to 44.1 kHz adjusted so the period corresponds exactly to the concert-pitch MIDI key.
- Pitch-stabilized recorded cycles, cosine-crossfaded sustained loops, RMS normalization with peak ceiling, source attack retained/shortened as needed.
- Distinct sampled roots distributed over the instrument range; nearest-sample key zones. No claim that all semitones were individually recorded. Tenor sax has two velocity zones. Other banks contain one layer.
- Sustained loops favor steady harmony exercises over natural performance vibrato and dynamics. Dry samples; no added reverb.
- The app's current Natural mode estimates pitch during registration; some residual offsets may occur. Stable mode reconstructs harmonics and locks pitch but is not a faithful recording playback.
- Outside the indicated range natural SF2 playback may be silent. No substitution of another instrument.
- Professional listening and cross-device physical audio tests are separate from numerical QA.

## Sources and licensing / 原典・ライセンス
All distributed instrument sample derivatives are offered under CC0 1.0 Universal. See LICENSE-CC0.txt and the original notices. CC0 permits use, adaptation, and redistribution, including commercial use, to the extent the rights holder may waive/license rights. No third-party commercial samples are included. The NoteVane app license is separate. No automatic endorsement by original creators.

* VSCO 2 Community Edition — Versilian Studios LLC and original contributors:
  https://github.com/sgossner/VSCO-2-CE
  https://vis.versilstudios.com/vsco-community.html
* FreePats Clarinet (2019-08-18) — recordings Tyler Dence (engineer), Kaili Dence (performer); original sound bank and loops Roberto.
  https://freepats.zenvoid.org/Reed/clarinet.html
* FreePats Tenor Saxophone (2020-07-17) — Versilian Community Sample Library recordings, original sound bank Roberto.
  https://freepats.zenvoid.org/Reed/saxophone.html
  https://versilian-studios.github.io/VCSL/

Sample-level provenance, source hashes, source and loop measurements, rejected recordings and output hashes: source-and-sample-QA.json. Render tests: render-QA.csv and render-QA.json. Browser tests, if present, are in browser-QA.json.
