# MUDIK! — Balik Kampung

Game menyetir pulang kampung lewat **Tol Trans Jawa yang sesungguhnya**. Dari Jakarta,
pilih tujuanmu — Bandung, Semarang, Yogyakarta, atau Surabaya — lalu nyetir 3 lajur
sambil menghindari truk dan bus, mengumpulkan amplop THR, menjaga bensin, dan mampir
ke rest area yang posisinya sesuai aslinya (KM 57, KM 102, KM 166, …). Sampai di
kampung = menang.

## Kenapa ide ini dipilih

Mudik adalah pengalaman kolektif paling Indonesia: jutaan orang tiap Lebaran menempuh
rute tol yang sama, menghafal rest area favoritnya, dan punya cerita soal macet,
hujan, dan bensin yang menipis. Tapi belum pernah ada game yang memakai rute tol
asli itu sebagai papan permainan. Efek kejutnya di situ — jarak, tarif tol, dan
rest area di game ini data nyata, bukan karangan. Bukan sekadar dodge-the-car:
ada manajemen bensin (mogok = kalah), event acak (hujan deras, macet panjang,
contraflow), siklus pagi–malam, dan tiga mobil dengan trade-off nyata.

## Fitur

- **4 tujuan nyata**: Bandung 150 km, Semarang ±450 km, Yogyakarta ±560 km,
  Surabaya ±800 km — lengkap dengan tarif tol Golongan I 2026 dan estimasi waktu.
- **Rest area sesuai aslinya, per tujuan**: Bandung [KM 57, 72, 88 Cipularang],
  Semarang/Yogyakarta [KM 57, 102, 166, 207, 260, 429],
  Surabaya [.. + KM 575, 725]. Lewat gerbang rest area = bensin penuh + 500 skor.
- **3 mobil dengan karakter berbeda**: Brio (lincah, bensin boros), Avanza
  (seimbang), Innova (tangki besar, badan lebar, pindah lajur lambat).
- **Rintangan**: truk, bus, mobil, motor — makin padat dan cepat seiring jarak.
- **Bensin**: habis seiring jarak; jeriken +25%, rest area isi penuh; habis = mogok.
- **Amplop THR** Rp25.000–Rp100.000 (dobel saat contraflow) + skor.
- **Near-miss**: lewat mepet tanpa tabrakan = +50 skor + teks "NGEBUT!".
- **Event acak** tiap ~120–180 km: HUJAN DERAS (pindah lajur lebih lambat),
  MACET PANJANG (lalu lintas padat 15 detik), CONTRAFLOW (jalan lengang, THR dobel).
- **Siklus waktu** pagi → siang → sore → malam; malam hari lampu depan menyala.
- **Gelar pemudik** saat sampai: Pemudik Sejati / Raja Tol / Sopir Handal /
  Pemudik Santai, plus statistik lengkap (waktu, THR, rest area, near-miss).
- **High score + waktu terbaik per tujuan** tersimpan di localStorage.
- **Suara WebAudio** (klakson, ding THR, tabrakan, fanfare) + tombol mute tersimpan.
- **Game feel**: screen shake, partikel, confetti/kembang api, speed lines, klakson.
- Parallax pinggir jalan: pohon dan papan penunjuk tol hijau ("YOGYAKARTA 120 KM").

## Cara main

- **Keyboard**: ← / → atau A / D pindah lajur, P atau Esc jeda, H klakson.
- **HP (touch)**: geser kiri/kanan, atau ketuk sisi kiri/kanan layar untuk pindah lajur.
- Pilih tujuan + mobil di menu, tekan **BERANGKAT**.
- Hindari kendaraan lain, ambil amplop THR dan jeriken bensin, mampir rest area
  sebelum bensin habis. Sampai di kota tujuan = menang.

## Tech stack

- Satu file HTML statis (`src/index.html`): HTML + CSS + JavaScript + Canvas 2D.
- Tanpa backend, tanpa dependensi, tanpa aset eksternal — semua visual digambar
  prosedural via canvas, semua suara dibuat via WebAudio oscillator.
- State machine eksplisit: MENU → PLAYING → PAUSED → GAME_OVER | ARRIVED.
- Satu game loop `requestAnimationFrame` + delta time; `window.S` diekspos
  untuk pengujian otomatis.

## Struktur folder

```
2026-12-07-mudik/
├── README.md
├── src/
│   └── index.html        # game lengkap (hasil export artifact)
├── tests/
│   └── verify.js         # harness verifikasi jsdom (alur penuh)
└── openspec/changes/2026-12-07-mudik/
    ├── proposal.md
    ├── design.md
    ├── tasks.md
    └── specs/mudik/spec.md
```

## Menjalankan dari source

Buka `src/index.html` langsung di browser (atau sajikan lewat server statis apa pun,
mis. `npx serve src`). Tidak perlu build.

## Verifikasi

`node tests/verify.js` — harness jsdom yang memainkan alur penuh:
menu → pilih tujuan/mobil → berangkat → HUD → kontrol keyboard → klakson →
jeda/lanjut → near-miss → THR → jeriken → rest area KM 57 (Yogyakarta) →
rest area KM 72 (Bandung, Cipularang) → event acak → mogok → coba lagi →
tabrakan → menu → sampai kampung → gelar + rekor → mute toggle.
Hasil: **73/73 lolos, 0 error konsol** (butuh `jsdom` dari `~/workspace/tagihkandulu/node_modules`).

## Link hasil

- Game: artifact `mudik-balik-kampung` (link dibagikan saat delivery)
- Repo: https://github.com/junanda24/daily-mudik
- Tanggal rilis: 2026-12-07

## Catatan / temuan saat build

- Data jarak & tarif tol: Daihatsu "Tarif Tol Trans Jawa 2026", Wikipedia
  "Jalan Tol Trans-Jawa", Trip.com "Daftar Rest Area Terbaik di Tol Trans Jawa".
  Jarak dibulatkan ke angka yang dipakai game (Bandung 150, Semarang 450,
  Yogyakarta 560, Surabaya 800 km).
- Awalnya rest area memakai satu daftar global yang difilter jarak — ini salah
  menaruh KM 102 Cipali di rute Bandung. Diperbaiki jadi daftar per tujuan:
  Bandung memakai KM 72 & 88 Cipularang (arah Bandung), sesuai daftar resmi
  rest area Cipularang.
- Skala waktu game: 1 detik nyata ≈ 1 menit jalan, jadi Bandung selesai ±2 menit
  dan Surabaya ±5,5 menit — sengaja dipercepat dari waktu tempuh asli (7–12 jam)
  agar satu sesi tetap singkat.
- Gelar "Pemudik Sejati" butuh THR ≥ Rp500.000; "Sopir Handal" butuh ≥ 3 near-miss;
  keduanya hanya mungkin diraih dengan sampai tujuan (tanpa tabrakan).
- Yang disengaja tidak dibuat: mode multiplayer, peta non-Jawa (mis. Merak–Banyuwangi
  penuh), dan suara mesin — ketiganya di luar scope satu sesi, dan tidak dibutuhkan
  untuk inti permainan.
