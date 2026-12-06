/* Independent verification harness for MUDIK! — Balik Kampung (2026-12-07-mudik).
 * Loads the exported artifact HTML in jsdom (canvas 2d + rAF-with-timestamp
 * + clientWidth/clientHeight stubs), then drives the FULL game:
 * menu (data check) -> pilih Yogyakarta + Innova -> berangkat -> HUD ->
 * pindah lajur keyboard -> klakson -> jeda/lanjut -> near-miss -> THR ->
 * jeriken -> rest area KM 57 -> event acak -> mogok -> coba lagi ->
 * tabrakan -> menu -> pilih Bandung -> berangkat -> sampai kampung ->
 * gelar + rekor -> main lagi -> jeda -> menu -> mute toggle.
 * Asserts zero console/jsdom errors throughout. White-box reads of window.S
 * are used only to aim inputs deterministically (player Y, obstacle rows);
 * the transitions themselves are driven through real DOM events.
 */
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/tagihkandulu/node_modules/jsdom');

const HTML_PATH = '/home/hatch/workspace/daily-webs/2026-12-07-mudik/src/index.html';
const raw = fs.readFileSync(HTML_PATH, 'utf8');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, timeout, label) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) { if (fn()) return true; await sleep(25); }
  console.log('TIMEOUT waiting for: ' + label);
  return false;
}

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail || e.message || e)));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
vc.on('warn', (...a) => { /* ignore warnings */ });

function ctxStub() {
  const grad = { addColorStop() {} };
  const target = {};
  return new Proxy(target, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => grad;
      if (k === 'measureText') return () => ({ width: 0 });
      if (k === 'getImageData') return () => ({ data: [] });
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}

const dom = new JSDOM(raw, {
  url: 'https://localhost/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(window) {
    let ts = 0;
    window.requestAnimationFrame = cb => setTimeout(() => cb(ts += 16), 16);
    window.cancelAnimationFrame = id => clearTimeout(id);
    window.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {}, removeEventListener() {}, removeListener() {} });
    window.scrollTo = () => {};
    window.HTMLCanvasElement.prototype.getContext = function () { return ctxStub(); };
    window.HTMLCanvasElement.prototype.getBoundingClientRect = function () {
      return { left: 0, top: 0, width: 480, height: 720, right: 480, bottom: 720, x: 0, y: 0 };
    };
    Object.defineProperty(window.HTMLElement.prototype, 'clientWidth', { get() { return 480; }, configurable: true });
    Object.defineProperty(window.HTMLElement.prototype, 'clientHeight', { get() { return 720; }, configurable: true });
    window.Element.prototype.scrollIntoView = function () {};
  }
});

const { window } = dom;
const { document } = window;
const $ = id => document.getElementById(id);
const S = () => window.S;
function click(el) { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); }
function key(k) { window.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }
const PY = 720 * 0.79; // pemainY() dengan H=720 (stub)
const GELAR = ['Pemudik Sejati', 'Raja Tol', 'Sopir Handal', 'Pemudik Santai'];

(async () => {
  await sleep(300);

  // ---------- 1. Menu & data nyata ----------
  check('state awal MENU', S().state === 'MENU', S().state);
  check('layar menu tampil', $('layarMenu').classList.contains('tampil'));
  check('4 kartu tujuan', $('gridTujuan').children.length === 4, $('gridTujuan').children.length);
  const menuTujuan = $('gridTujuan').textContent;
  check('Bandung 150 km + tol Rp27.000', menuTujuan.includes('150 km') && menuTujuan.includes('Rp27.000'), menuTujuan.slice(0, 120));
  check('Semarang 450 km + tol Rp473.500', menuTujuan.includes('450 km') && menuTujuan.includes('Rp473.500'));
  check('Yogyakarta 560 km + tol Rp505.500', menuTujuan.includes('560 km') && menuTujuan.includes('Rp505.500'));
  check('Surabaya 800 km + tol Rp850.000', menuTujuan.includes('800 km') && menuTujuan.includes('Rp850.000'));
  check('jumlah rest area per tujuan tampil', menuTujuan.includes('3 rest area') && menuTujuan.includes('8 rest area'));
  check('3 kartu mobil', $('gridMobil').children.length === 3, $('gridMobil').children.length);
  const menuMobil = $('gridMobil').textContent;
  check('mobil Brio/Avanza/Innova tampil', menuMobil.includes('Brio') && menuMobil.includes('Avanza') && menuMobil.includes('Innova'));
  check('daftar rekor awal kosong', $('daftarRekor').textContent.includes('Belum ada rekor'));

  // ---------- 2. Pilih Yogyakarta + Innova, berangkat ----------
  click($('gridTujuan').children[2]); // Yogyakarta
  click($('gridMobil').children[2]);  // Innova
  await sleep(100);
  click($('btnBerangkat'));
  await sleep(200);
  check('berangkat -> PLAYING', S().state === 'PLAYING', S().state);
  check('tujuan Yogyakarta 560 km', S().tujuan.id === 'yogyakarta' && S().tujuan.km === 560, S().tujuan.id);
  check('mobil Innova (jangkauan 260)', S().mobil.id === 'innova' && S().mobil.jangkauan === 260, S().mobil.id);
  check('HUD tampil saat main', $('hud').classList.contains('tampil'));
  check('bensin mulai 100% (toleransi 1 frame drain)', S().bensin > 99.9, S().bensin);
  check('HUD rest area berikut KM 57', $('hudRest').textContent.includes('57'), $('hudRest').textContent);

  // ---------- 3. Jalan berjalan ----------
  await sleep(2000);
  check('jarak bertambah', S().jarak > 1, 'jarak=' + S().jarak.toFixed(2));
  check('kecepatan > 0', S().kecepatan > 50, 'v=' + S().kecepatan.toFixed(1));
  check('bensin berkurang', S().bensin < 100 && S().bensin > 90, 'bensin=' + S().bensin.toFixed(1));
  check('skor = km*10 + thr/1000 + bonus', S().skor === Math.floor(S().jarak * 10 + S().thr / 1000 + S().bonus), 'skor=' + S().skor);
  check('HUD sisa km tampil', $('hudSisa').textContent.includes('km'), $('hudSisa').textContent);

  // ---------- 4. Kontrol keyboard ----------
  key('ArrowLeft');
  check('panah kiri -> lajur 0', S().lajur === 0, S().lajur);
  key('ArrowRight'); key('ArrowRight');
  check('panah kanan 2x -> lajur 2', S().lajur === 2, S().lajur);
  key('ArrowRight');
  check('lajur mentok di 2', S().lajur === 2, S().lajur);
  key('a');
  check('tombol A -> lajur 1', S().lajur === 1, S().lajur);
  await sleep(300);
  check('lajurX meluncur halus mendekati target', Math.abs(S().lajurX - 1) < 0.2, 'lajurX=' + S().lajurX.toFixed(2));

  // ---------- 5. Klakson ----------
  click($('btnKlakson'));
  check('klakson aktif (klaksonT > 0)', S().klaksonT > 0, S().klaksonT);

  // ---------- 6. Jeda / lanjut ----------
  key('p');
  await sleep(100);
  check('P -> PAUSED', S().state === 'PAUSED', S().state);
  check('layar jeda tampil', $('layarJeda').classList.contains('tampil'));
  const jarakSaatJeda = S().jarak;
  await sleep(500);
  check('jarak diam saat jeda', Math.abs(S().jarak - jarakSaatJeda) < 0.001, 'jarak=' + S().jarak.toFixed(3));
  click($('btnLanjut'));
  await sleep(100);
  check('LANJUT -> PLAYING', S().state === 'PLAYING', S().state);

  // ---------- 7. Near-miss ----------
  S().lajur = 1; S().lajurX = 1;
  const nyaris0 = S().nyaris;
  S().rintangan.push({ jenis: 'mobil', lajurX: 0, y: PY - 250, lebar: 0.66, tinggi: 100, kecepatan: 0, warna: '#fff', sudahLewat: false });
  const okNyaris = await waitFor(() => S().nyaris > nyaris0, 5000, 'near-miss');
  check('near-miss tercatat (+50 bonus)', okNyaris && S().bonus >= 50, 'nyaris=' + S().nyaris + ' bonus=' + S().bonus);
  check('tetap PLAYING setelah near-miss', S().state === 'PLAYING', S().state);

  // ---------- 8. Pickup THR & jeriken ----------
  const thr0 = S().thr, bonus0 = S().bonus;
  S().pickup.push({ jenis: 'thr', lajurX: 1, y: PY, goyang: 0 });
  const okThr = await waitFor(() => S().thr > thr0, 3000, 'ambil THR');
  check('amplop THR terkumpul Rp25rb–100rb', okThr && S().thr - thr0 >= 25000 && S().thr - thr0 <= 100000, 'thr+=' + (S().thr - thr0));
  check('THR +100 bonus skor', S().bonus >= bonus0 + 100, 'bonus=' + S().bonus);
  S().bensin = 50;
  S().pickup.push({ jenis: 'jeriken', lajurX: 1, y: PY, goyang: 0 });
  const okJeriken = await waitFor(() => S().bensin > 50, 3000, 'ambil jeriken');
  check('jeriken +25% bensin', okJeriken && Math.abs(S().bensin - 75) < 2, 'bensin=' + S().bensin.toFixed(1));

  // ---------- 9. Rest area KM 57 ----------
  S().jarak = 55.5; S().bensin = 40;
  const rest0 = S().restBerhenti;
  const okRest = await waitFor(() => S().restBerhenti > rest0, 8000, 'gerbang rest area KM 57');
  check('gerbang rest area KM 57 dilewati', okRest, 'rest=' + S().restBerhenti);
  check('rest area isi bensin penuh (toleransi drain 1 frame)', S().bensin > 99, 'bensin=' + S().bensin);
  check('rest area +500 bonus', S().bonus >= 500, 'bonus=' + S().bonus);
  check('banner rest area tampil', $('banner').textContent.includes('KM 57'), $('banner').textContent);
  check('HUD rest area berikut jadi KM 102', $('hudRest').textContent.includes('102'), $('hudRest').textContent);

  // ---------- 10. Event acak ----------
  S().eventBerikutKm = S().jarak + 0.3;
  const okEvent = await waitFor(() => S().event !== null, 5000, 'event acak');
  check('event acak terpicu', okEvent, S().event && S().event.jenis);
  check('HUD event tampil saat event aktif', $('hudEvent').textContent.length > 3, $('hudEvent').textContent);
  if (S().event) S().event.sisa = 0.05;
  const okEventAkhir = await waitFor(() => S().event === null, 3000, 'event berakhir');
  check('event berakhir & dijadwalkan ulang', okEventAkhir && S().eventBerikutKm > S().jarak, 'berikut=' + S().eventBerikutKm);

  // ---------- 11. Mogok ----------
  S().bensin = 0.4;
  const okMogok = await waitFor(() => S().state === 'GAME_OVER', 8000, 'mogok');
  check('bensin habis -> GAME_OVER mogok', okMogok && S().sebabKalah === 'mogok', S().sebabKalah);
  check('layar game over tampil, judul MOGOK!', $('layarGameOver').classList.contains('tampil') && $('judulGameOver').textContent === 'MOGOK!');
  check('statistik game over terisi', $('goJarak').textContent.includes('km') && $('goSkor').textContent.length > 0);
  click($('btnCobaLagi'));
  await sleep(150);
  check('COBA LAGI -> PLAYING dari nol', S().state === 'PLAYING' && S().jarak < 1, S().state + ' jarak=' + S().jarak.toFixed(2));

  // ---------- 12. Tabrakan ----------
  S().bensin = 100; S().lajur = 1; S().lajurX = 1;
  S().rintangan.push({ jenis: 'mobil', lajurX: 1, y: PY, lebar: 0.66, tinggi: 100, kecepatan: 80, warna: '#fff', sudahLewat: false });
  const okTabrak = await waitFor(() => S().state === 'GAME_OVER', 5000, 'tabrakan');
  check('tabrakan -> GAME_OVER', okTabrak && S().sebabKalah === 'tabrakan', S().sebabKalah);
  check('judul TABRAKAN!', $('judulGameOver').textContent === 'TABRAKAN!');
  const rekor = JSON.parse(window.localStorage.getItem('mudik-balik-kampung:rekor') || '{}');
  check('rekor tersimpan di localStorage', !!(rekor.yogyakarta && rekor.yogyakarta.skor > 0), JSON.stringify(rekor));
  click($('btnMenuOver'));
  await sleep(150);
  check('kembali ke MENU', S().state === 'MENU', S().state);
  check('menu tampilkan rekor Yogyakarta', $('gridTujuan').textContent.includes('Rekor:'), $('gridTujuan').textContent.slice(0, 200));

  // ---------- 13. Sampai kampung (Bandung) ----------
  click($('gridTujuan').children[0]); // Bandung
  click($('btnBerangkat'));
  await sleep(200);
  check('berangkat Bandung -> PLAYING', S().state === 'PLAYING' && S().tujuan.id === 'bandung', S().tujuan.id);
  // Rest area per tujuan: Bandung pakai KM 72 Cipularang, bukan KM 102 Cipali.
  // Lewati gerbang satu per satu (lompat jarak bikin dua gerbang tumpang tindih
  // dan banner terakhir yang menang jadi KM 57 — artefak skenario uji, bukan bug).
  S().jarak = 56.0; S().bensin = 40;
  const restBdg0 = S().restBerhenti;
  const okRest57 = await waitFor(() => S().restBerhenti > restBdg0, 8000, 'gerbang rest area KM 57 Bandung');
  check('Bandung lewati rest area KM 57', okRest57 && $('banner').textContent.includes('KM 57'), $('banner').textContent);
  S().jarak = 71.5; S().bensin = 40;
  const okRestBdg = await waitFor(() => S().restBerhenti > restBdg0 + 1, 8000, 'gerbang rest area KM 72 Bandung');
  check('Bandung lewati rest area KM 72 (Cipularang)', okRestBdg && $('banner').textContent.includes('KM 72'), $('banner').textContent);
  check('KM 102 tidak muncul di rute Bandung', !$('banner').textContent.includes('KM 102'), $('banner').textContent);
  S().jarak = 149.9; S().bensin = 100; S().rintangan = [];
  const okSampai = await waitFor(() => S().state === 'ARRIVED', 8000, 'sampai tujuan');
  check('jarak = tujuan -> ARRIVED', okSampai, S().state + ' jarak=' + S().jarak);
  check('layar sampai tampil', $('layarSampai').classList.contains('tampil'));
  check('teks sampai menyebut Bandung', $('sampaiKota').textContent.includes('Bandung'), $('sampaiKota').textContent);
  check('gelar valid', GELAR.includes($('gelarVal').textContent), $('gelarVal').textContent);
  check('statistik sampai terisi', $('spWaktu').textContent.includes(':') && $('spSkor').textContent.length > 0 && $('spTol').textContent.includes('Rp'));
  check('skor akhir sesuai rumus', S().skor === Math.floor(S().jarak * 10 + S().thr / 1000 + S().bonus), 'skor=' + S().skor);
  check('confetti/kembang api muncul', S().partikel.length > 0, 'partikel=' + S().partikel.length);
  const rekor2 = JSON.parse(window.localStorage.getItem('mudik-balik-kampung:rekor') || '{}');
  check('rekor Bandung tersimpan + waktu terbaik', !!(rekor2.bandung && rekor2.bandung.skor > 0 && rekor2.bandung.waktu !== null), JSON.stringify(rekor2.bandung));
  click($('btnMainLagi'));
  await sleep(150);
  check('MAIN LAGI -> PLAYING', S().state === 'PLAYING', S().state);
  click($('btnJeda'));
  await sleep(100);
  check('jeda dari HUD', S().state === 'PAUSED', S().state);
  click($('btnMenuJeda'));
  await sleep(150);
  check('MENU dari jeda', S().state === 'MENU', S().state);

  // ---------- 14. Mute ----------
  const label0 = $('labelSuara').textContent;
  click($('btnSuaraMenu'));
  await sleep(100);
  check('mute toggle ubah label', $('labelSuara').textContent !== label0 && $('labelSuara').textContent.includes('Mati'), $('labelSuara').textContent);
  check('mute tersimpan di localStorage', window.localStorage.getItem('mudik-balik-kampung:diam') === 'true');
  click($('btnSuaraMenu'));
  await sleep(100);
  check('mute toggle kembali hidup', $('labelSuara').textContent.includes('Hidup'), $('labelSuara').textContent);

  // ---------- 15. Tanpa error ----------
  check('nol error jsdom/konsol selama alur penuh', errors.length === 0, errors.slice(0, 3).join(' | '));

  console.log('\n==== HASIL: ' + pass + ' lolos, ' + fail + ' gagal ====');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('HARNESS ERROR: ' + (e && e.stack || e)); process.exit(2); });
