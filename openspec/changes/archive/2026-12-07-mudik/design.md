# Design — MUDIK! Balik Kampung

## Stack
- Satu file `index.html` (HTML + CSS + JS inline) sebagai web artifact static.
- Canvas 2D untuk game; DOM untuk menu/HUD/layar akhir (mudah dibaca & responsif).
- WebAudio API (oscillator, tanpa file suara) untuk efek suara.
- localStorage via satu modul `store` (high score per tujuan, mute).

## Arsitektur (ikut ARCHITECTURE.md §1 & §5)
- Satu state object `S` (bukan variabel global berserakan).
- Data terpisah: `ROUTES` (tujuan + jarak + tarif + rest area), `CARS` (statistik mobil),
  `REST_AREAS` (KM nyata), `EVENTS`.
- Satu game loop `requestAnimationFrame` + delta time (frame-rate independent).
- Entity punya `update(dt)` / `render(ctx)`; object pooling untuk partikel.
- State machine eksplisit: MENU → PLAYING → PAUSED → GAME_OVER | ARRIVED.
- Input: keyboard + touch (swipe & tap), handler tipis → update state → render.

## Lima keranjang state
1. **Lokal** (di `S`): posisi lajur, bensin, jarak, skor, THR, rintangan, partikel, event.
2. **URL**: tidak dipakai (game, bukan halaman shareable).
3. **Server state**: tidak ada (tanpa backend).
4. **Global client UI**: mute (localStorage), pilihan tujuan/mobil terakhir.
5. **Form**: tidak ada.

## Visual world (local-impeccable: mode Experience)
- Dunia: jalan Tol Trans Jawa, langit gradien yang berubah pagi→siang→sore→malam.
- Palet: aspal gelap kebiruan, marka kuning-putih, langit oranye senja sebagai aksen
  khas mudik sore; mobil pemain merah cerah (kontras), truk/bus warna kusam.
- Tipografi: sistem font tebal (system-ui, weight 800/900) untuk angka HUD raksasa;
  judul dengan letter-spacing rapat, gaya poster.
- Signature elements: (1) papan penunjuk tol hijau di pinggir jalan dengan jarak kota
  asli; (2) gerbang rest area KM asli; (3) amplop THR merah-emas melayang.
- Animasi: lerp pindah lajur, screen shake, partikel koin, confetti kedatangan,
  hujan diagonal saat event hujan, speed lines saat ngebut.

## Skala game
- 1 km game ≈ 1 detik pada kecepatan dasar (diskalakan agar Bandung ~2 menit,
  Surabaya ~5 menit: kecepatan bertambah dengan jarak).
- Lebar jalan 3 lajur; canvas portrait 480×720 (diskalakan ke layar).

## Suara (WebAudio, tanpa aset)
- ding THR (sine 880→1320 Hz), gluk bensin (triangle turun), klakson (sawtooth 220 Hz
  2x pendek), tabrakan (noise burst + low sine), fanfare sampai kampung (arpeggio).

## Tasks
Lihat `tasks.md`.
