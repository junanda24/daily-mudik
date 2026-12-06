# Spec — MUDIK! Balik Kampung

## Rute & data nyata (ground truth riset 2026-12-07)
- Bandung 150 km · Semarang ±450 km · Yogyakarta ±560 km · Surabaya ±800 km
  (sumber: Daihatsu tarif tol 2026, Wikipedia Jalan Tol Trans-Jawa, Trip.com rest area).
- Rest area (arah timur, KM): 57, 102, 166, 207, 260, 429, 575, 725.
  Hanya rest area dengan KM ≤ jarak tujuan yang muncul di perjalanan itu.
- Tarif tol referensi (Gol. I, 2026): Bandung ±Rp27.000 (Cikampek Utama),
  Semarang ±Rp473.500, Yogyakarta ±Rp505.500, Surabaya ±Rp850.000–986.000.
  Ditampilkan di layar pilih tujuan sebagai info, bukan biaya gameplay.

## Mobil (pilih 1 sebelum berangkat)
- **Brio** — lincah (pindah lajur cepat), tangki kecil (bensin boros).
- **Avanza** — seimbang (default).
- **Innova** — tangki besar (bensin irit), badan lebar & pindah lajur lambat.

## Requirements

### R1 — State machine
- SHALL ada state eksplisit: `MENU → PLAYING → PAUSED → GAME_OVER | ARRIVED`.
- WHEN game dimuat THEN tampil MENU (judul, pilih tujuan, pilih mobil, high score).
- WHEN tombol "BERANGKAT" ditekan THEN state PLAYING, jarak 0, bensin penuh.
- WHEN P/Esc ditekan saat PLAYING THEN PAUSED; tekan lagi → lanjut.

### R2 — Kendali
- SHALL pindah lajur dengan ←/→ atau A/D (keyboard), geser kiri/kanan (touch swipe),
  dan tap sisi kiri/kanan layar.
- WHEN pindah lajur THEN mobil meluncur halus (lerp), bukan teleport.
- SHALL ada tombol klakson (bunyi + animasi) — murni delight, tanpa efek gameplay.

### R3 — Rintangan & tabrakan
- SHALL ada rintangan: truk (lambat, lebar), bus, mobil, motor (cepat, sempit).
- WHEN mobil pemain bertabrakan dengan rintangan THEN GAME_OVER (layar tabrakan).
- WHEN pemain lewat sangat dekat dengan rintangan tanpa tabrakan (near-miss)
  THEN skor bonus +50 dan teks "NGEBUT!" muncul.
- SHALL kepadatan & kecepatan rintangan naik seiring jarak tempuh.

### R4 — Bensin & mogok
- SHALL bensin berkurang seiring jarak (laju tergantung mobil).
- WHEN bensin habis THEN GAME_OVER dengan alasan "MOGOK — bensin habis".
- SHALL ada pickup jeriken bensin (+25%) dan rest area mengisi penuh.

### R5 — THR & skor
- SHALL amplop THR muncul berkala; WHEN diambil THEN +Rp25.000–Rp100.000
  (acak) ke total THR dan +100 skor.
- SHALL skor = km tempuh × 10 + THR/1000 + bonus near-miss.
- SHALL high score + waktu terbaik per tujuan tersimpan di localStorage.

### R6 — Rest area
- SHALL tiap rest area di rute muncul sebagai gerbang di jalan pada KM-nya.
- WHEN pemain melewati gerbang rest area THEN bensin penuh, +500 skor,
  banner "ISTIRAHAT KM 57 — bensin penuh!" tampil 2 detik.
- SHALL HUD menampilkan rest area berikutnya ("Rest area KM 102 — 45 km lagi").

### R7 — Event acak
- SHALL event acak muncul tiap ~120–180 km: HUJAN DERAS (jalan licin: pindah lajur
  lebih lambat, jarak pandang berkurang, hujan digambar), MACET PANJANG (rintangan
  padat & lambat 15 detik), CONTRAFLOW (rintangan berkurang, THR dobel 15 detik).
- WHEN event aktif THEN banner + ikon status tampil di HUD.

### R8 — Siklus waktu & visual
- SHALL langit & suasana berubah seiring jarak: pagi → siang → sore → malam
  (malam: lampu depan mobil menyala, jalan lebih gelap).
- SHALL ada parallax pinggir jalan: pohon, papan penunjuk ("YOGYAKARTA 120 KM"),
  dan garis jalan bergerak sesuai kecepatan.
- SHALL ada screen shake saat tabrakan dan partikel saat ambil THR/bensin.

### R9 — Menang & gelar
- WHEN jarak tempuh = jarak tujuan THEN ARRIVED: layar "SAMPAI KAMPUNG!",
  kembang api/confetti, statistik (waktu, THR, rest area disinggahi, near-miss),
  dan gelar: "Pemudik Sejati" (tanpa tabrakan & THR ≥ Rp500rb), "Sopir Handal"
  (tanpa tabrakan), "Raja Tol" (skor ≥ 15.000), selain itu "Pemudik Santai".
- SHALL ada tombol "MAIN LAGI" dan "GANTI TUJUAN".

### R10 — Suara
- SHALL ada suara WebAudio: ambil THR (ding), bensin (gluk), klakson, tabrakan,
  kembang api. SHALL ada tombol mute yang tersimpan.

### R11 — Tanpa softlock & tanpa error
- SHALL tidak ada kondisi yang membuat game macet tanpa jalan keluar.
- SHALL tidak ada error console selama alur penuh: menu → main → jeda → kalah →
  restart → menang.
