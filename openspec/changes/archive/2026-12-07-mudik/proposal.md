# Proposal — MUDIK! Balik Kampung

## Apa ini
Game HTML5 canvas: kamu nyetir mobil pulang kampung lewat **Tol Trans Jawa beneran** —
dari Jakarta menuju Bandung / Semarang / Yogyakarta / Surabaya. Tiga lajur, hindari truk & bus,
kumpulin amplop THR, jaga bensin, dan mampir ke **rest area KM 57, KM 102, KM 166, KM 207,
KM 260, KM 429, KM 575, KM 725** yang posisinya sesuai aslinya. Sampai di kampung = menang.

## Kenapa ini mengejutkan
- **Mudik adalah pengalaman kolektif paling Indonesia** — jutaan orang tiap Lebaran
  menempuh rute yang sama, tapi belum pernah ada game yang memakai rute tol aslinya
  sebagai papan permainan. Jarak (150–800 km), tarif tol, dan rest area semuanya data nyata.
- **Bukan sekadar dodge-the-car**: ada manajemen bensin (mogok = kalah), event acak
  (hujan deras, macet panjang, contraflow), siklus siang–malam sepanjang perjalanan,
  dan pilihan mobil dengan trade-off nyata (tangki vs kelincahan).
- **Momen delight**: klakson, bonus near-miss "NGEBUT!", banner rest area asli,
  kembang api saat sampai kampung, gelar pemudik berdasarkan gaya main.

## Kenapa bentuk ini (game web, frontend-only)
- Game = bentuk yang pas: mekanik nyetir butuh interaksi real-time, cocok dimainkan
  3–5 menit di HP sambil nunggu apa pun.
- Frontend-only cukup: semua data (rute, rest area, tarif) statis & terverifikasi dari riset;
  skor tersimpan di localStorage. **Tidak perlu backend** — backend di sini cuma nambah
  kompleksitas tanpa nilai.
- Satu file HTML artifact: langsung bisa dimainkan dari link, tanpa install.

## Bukan utilitas receh?
Bukan. Ini game lengkap: state machine (menu → main → jeda → menang/kalah),
4 tujuan × 3 mobil, ekonomi bensin + THR, event acak, progres jarak, high score
per tujuan, suara, partikel, screen shake. Jauh di atas bar JUKIR!/TAWAR! sebagai
patokan — mekaniknya beda total dari seri Juragan (lane-dodger + resource management,
bukan time-management).

## Anti-AI-slop
Copy Bahasa Indonesia natural, gaya obrolan pemudik ("Bensin tinggal setengah, mampir
KM 57 dulu!"), tanpa emoji di label UI (ikon digambar via canvas/CSS), tanpa lorem ipsum.

## IP check
Semua aset visual digambar prosedural via canvas (mobil, truk, jalan, pemandangan).
Tidak ada sprite/karakter berlisensi, tidak ada foto pihak ketiga. Nama kota, ruas tol,
dan rest area adalah fakta publik (data riset tercantum di README).

## Target
- Mobile-first (touch: geser / tap kiri-kanan), keyboard di desktop (← → / A D).
- Satu sesi: Bandung ~2 menit, Surabaya ~5 menit.
