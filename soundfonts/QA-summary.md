# Numerical quality assessment / 数値検証結果

All measurements are from the provided files; no subjective listening evaluation is claimed.

| Instrument | Concert range | Recorded zones | MB | Max sustained pitch error (cent) | Max app calibration offset (cent) |
|---|---|---:|---:|---:|---:|
|フルート / Flute|C4–C7|7|0.77|0.011|0.01|
|オーボエ / Oboe|B♭3–F6|7|0.76|0.025|0.02|
|クラリネット / Clarinet|D3–D6|9|0.98|0.019|0.02|
|テナーサクソフォン / Tenor Saxophone|A♭2–E6|46|4.99|0.019|0.01|
|ファゴット / Bassoon|C♯2–E5|6|0.65|0.019|0.01|
|トランペット / Trumpet|F3–C6|7|0.76|0.019|0.02|
|ホルン / French Horn|B1–F5|6|0.65|1.753|0.07|
|テナートロンボーン / Tenor Trombone|B♭1–G4|7|0.76|0.019|0.01|
|チューバ / Tuba|F1–D4|7|0.71|0.204|0.02|
|ピッコロ / Piccolo|E♭5–G7|5|0.54|0.019|0.02|
|コントラバス / Contrabass|E1–E♭4|11|1.16|0.187|0.02|
|アルトサクソフォン / Alto Saxophone|C♯3–A♭5|16|1.76|0.019|0.02|
|バリトンサクソフォン / Baritone Saxophone|C♯2–A♭4|16|1.74|0.019|0.02|

All 508 rendered note/velocity cases tested; 24 kHz SpessaSynth core identical to NoteVane v3.0.1; 1–2 s sustained window.
30 s sustain (one central note per instrument): max final pitch error 0.019 cent; max first-to-last RMS level change 0.42 dB.
A4=442 Hz, equal and just major triads (26 three-note renders): max frequency error 0.135 cent before the app's additional registration calibration.
Natural-mode calibration uses sustained windows where available, with a fallback for short recordings. See calibration-QA.json for full-range comparison with the old estimator.
5 original recordings rejected due to unstable phase tracking; all 32 new sax samples accepted. Output zones use nearest accepted source.
