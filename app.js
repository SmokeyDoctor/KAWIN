(() => {
'use strict';
const { n, daftar, tgl, kunci, selisihHari, kandidat, ambil } = Hitung;
const $ = (s, a = document) => a.querySelector(s);
const layar = $('#layar'), lembar = $('#lembar'), toastEl = $('#toast');

/* ---------- Penyimpanan ---------- */
const K = 'nikah.data';
const S = { r: null, buka: new Set(), pihak: 'semua', detail: null, pesanSync: '', kalkulator: 0, cariBudget: '', cariBanding: '', cariReal: '', saringBudget: 'semua', saringBanding: 'semua', saringReal: 'semua' };
const JENIS = ['grup', 'kat', 'item', 'nabung', 'tugas', 'tamu', 'catatan'];

function bersihkan(r) {
  if (!r || typeof r !== 'object' || !r.set || r.set.t !== 'set') return null;
  const b = { set: r.set };
  for (const id in r) {
    let x = r[id];
    if (id === 'set' || !/^[a-zA-Z]\w{0,60}$/.test(id) || !x || !JENIS.includes(x.t)) continue;
    if (x.t === 'item') { ['links', 'opsi', 'bayar', 'cakup'].forEach(k => { if (!Array.isArray(x[k])) x[k] = []; }); x = Hitung.pindahkan(x); }
    if (x.t === 'kat' && !Array.isArray(x.links)) x.links = [];
    b[id] = x;
  }
  return b;
}
function muat() { try { return bersihkan(JSON.parse(localStorage.getItem(K))); } catch { return null; } }
function tulis() {
  try { localStorage.setItem(K, JSON.stringify(S.r)); }
  catch { toast('Data gagal disimpan di HP ini. Unduh cadangan dari Pengaturan.'); }
}
const idBaru = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ubah = (id, f) => ({ [id]: { ...S.r[id], ...f } });
const urutBaru = (t, f = () => true) => Math.max(0, ...daftar(S.r, t).filter(f).map(x => n(x.u))) + 1;

// p = {id: catatan | null}. null berarti hapus.
function simpan(p, pesan, urung) {
  const lama = {};
  for (const id in p) {
    lama[id] = S.r[id] || null;
    if (p[id] === null) delete S.r[id]; else S.r[id] = p[id];
  }
  tulis(); Sync.kirim(p); render();
  if (pesan) toast(pesan, urung ? () => simpan(lama, 'Dikembalikan') : null);
}

/* ---------- Format ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ribu = x => Math.abs(Math.round(n(x))).toLocaleString('id-ID');
const rp = x => (Math.round(n(x)) < 0 ? '−' : '') + 'Rp' + ribu(x);
const tanda = x => (x > 0 ? '+' : '') + rp(x);
const angka = s => { const d = String(s ?? '').replace(/\D/g, ''); return d ? Number(d.slice(0, 13)) : 0; };
const fmtTgl = (s, o = { day: 'numeric', month: 'short', year: 'numeric' }) => { const d = s instanceof Date ? s : tgl(s); return d ? d.toLocaleDateString('id-ID', o) : ''; };
const hariIni = () => kunci(new Date());
const url = s => { try { const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : 'https://' + s); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : ''; } catch { return ''; } };
const nama = k => k === 'w' ? S.r.set.wanita || 'Mempelai wanita' : k === 'p' ? S.r.set.pria || 'Mempelai pria' : 'Keluarga/lainnya';
const hati = x => x ? `<span class="hati" role="img" aria-label="Nilai ${n(x)} dari 5">${'♥'.repeat(n(x))}<i>${'♥'.repeat(5 - n(x))}</i></span>` : '';
const teksLink = t => esc(t).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);

const IK = {
  rumah: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M12 17c-2-1.400-3-2.400-3-3.600a1.500 1.500 0 0 1 3-.5 1.500 1.500 0 0 1 3 .5c0 1.200-1 2.200-3 3.600z"/>',
  budget: '<rect x="5" y="4" width="14" height="17" rx="2.500"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
  banding: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
  nabung: '<path d="M4 12c0-3.500 3.500-6 8-6 1.200 0 2.300.2 3.300.5L18 5v3.200c1 .8 1.700 1.800 2 2.800h1.500v4H19c-.6.8-1.300 1.400-2 1.900V20h-3v-1.700c-1.300.2-2.700.2-4 0V20H7v-3c-1.900-1.200-3-3-3-5z"/><path d="M10 9.500h4M16 12h.01"/>',
  belanja: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0M9 14l2 2 4-4"/>',
  lain: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  cek: '<path d="M5 13l4.500 4.500L19 7"/>', tambah: '<path d="M12 5v14M5 12h14"/>', tutup: '<path d="M6 6l12 12M18 6L6 18"/>', bawah: '<path d="M6 9l6 6 6-6"/>', kanan: '<path d="M9 6l6 6-6 6"/>', kiri: '<path d="M15 6l-6 6 6 6"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 6 6l1-1"/>',
  hapus: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', ubah: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  tugas: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M8.500 14l2.500 2.500 4.500-5"/>', tamu: '<circle cx="9" cy="8" r="3.500"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3 2.700 3 5.500"/>', catatan: '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>', atur: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', bagi: '<path d="M12 15V4M8 7l4-4 4 4M5 12v8h14v-8"/>'
};
const ik = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`;
const burung = k => `<svg viewBox="0 0 70 72" aria-hidden="true"><use href="#burung-${k}"/></svg>`;
const kosong = (teks, tombol = '') => `<div class="kosong">${burung(teks.length % 2 ? 'w' : 'p')}<p>${teks}</p>${tombol}</div>`;
const tb = (aksi, teks, kelas = '', data = '') => `<button type="button" class="tbl ${kelas}" data-aksi="${aksi}" ${data}>${teks}</button>`;

/* ---------- Toast & lembar ---------- */
let waktuToast;
function toast(pesan, urung) {
  clearTimeout(waktuToast);
  (lembar.open ? lembar : document.body).append(toastEl);
  toastEl.innerHTML = `<span>${esc(pesan)}</span>${urung ? '<button type="button">Urungkan</button>' : ''}`;
  if (urung) $('button', toastEl).onclick = () => { toastEl.innerHTML = ''; urung(); };
  waktuToast = setTimeout(() => { toastEl.innerHTML = ''; }, urung ? 7000 : 3500);
}

let kirimForm = null, kotor = false;
function bukaLembar({ judul, isi, kaki = '', simpan: s, detail = null }) {
  const atas = lembar.open && detail && S.detail && S.detail.id === detail.id ? $('.lembar-isi', lembar).scrollTop : 0;
  S.detail = detail; kirimForm = s || null; kotor = false;
  document.body.append(toastEl);
  const badan = `<div class="lembar-kepala"><h2 id="lembar-judul" tabindex="-1" autofocus>${esc(judul)}</h2><button type="button" class="bulat" data-aksi="tutup" aria-label="Tutup">${ik('tutup')}</button></div>
    <div class="lembar-isi">${isi}</div>${kaki || s ? `<div class="lembar-kaki">${kaki}${s ? '<button class="tbl">Simpan</button>' : ''}</div>` : ''}`;
  lembar.innerHTML = s ? `<form class="lf" novalidate>${badan}</form>` : badan;
  if (!lembar.open) lembar.showModal();
  $('.lembar-isi', lembar).scrollTop = atas;
  if (s && matchMedia('(hover:hover)').matches) $('.lembar-isi input:not([type=radio],[type=checkbox],[type=date])', lembar)?.focus();
}
function kosongkanLembar() { S.detail = null; kirimForm = null; document.body.append(toastEl); lembar.innerHTML = ''; }
function tutup() { if (lembar.open) { lembar.close(); kosongkanLembar(); } }
// Event close datang belakangan; jangan sampai menghapus lembar yang baru dibuka.
lembar.addEventListener('close', () => { if (!lembar.open) kosongkanLembar(); });
lembar.addEventListener('click', e => { if (e.target === lembar && !kotor) tutup(); });
lembar.addEventListener('input', () => { kotor = true; });
lembar.addEventListener('submit', async e => {
  e.preventDefault();
  if (!kirimForm) return;
  $('.galat', lembar)?.remove();
  const salah = await kirimForm(Object.fromEntries(new FormData(e.target)), new FormData(e.target));
  if (salah) $('.lembar-isi', lembar).insertAdjacentHTML('beforeend', `<p class="galat" role="alert">${esc(salah)}</p>`), $('.galat', lembar).scrollIntoView({ block: 'nearest' });
});

/* ---------- Isian ---------- */
const F = {
  teks: (nm, lb, v = '', x = '') => `<label class="isian"><span>${lb}</span><input name="${nm}" value="${esc(v)}" autocomplete="off" ${x}></label>`,
  uang: (nm, lb, v = 0, x = '') => `<label class="isian"><span>${lb}</span><span class="uang"><i>Rp</i><input name="${nm}" inputmode="numeric" data-uang placeholder="0" autocomplete="off" value="${v || v === 0 && x.includes('data-nol') ? ribu(v) : ''}" ${x}></span></label>`,
  tgl: (nm, lb, v = '') => `<label class="isian"><span>${lb}</span><input type="date" name="${nm}" value="${esc(v)}"></label>`,
  area: (nm, lb, v = '', x = '') => `<label class="isian"><span>${lb}</span><textarea name="${nm}" ${x}>${esc(v)}</textarea></label>`,
  pilih: (nm, lb, v, op, x = '') => `<label class="isian"><span>${lb}</span><select name="${nm}" ${x}>${op.map(([a, b]) => `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`,
  radio: (nm, lb, v, op, k = '') => `<fieldset class="isian"><legend>${lb}</legend><div class="pilihan ${k}">${op.map(([a, b]) => `<label><input type="radio" name="${nm}" value="${esc(a)}" ${String(a) === String(v) ? 'checked' : ''}><span>${esc(b)}</span></label>`).join('')}</div></fieldset>`
};
function bacaLink(s) {
  const b = String(s || '').split(/\s+/).filter(Boolean), l = b.map(url);
  return l.includes('') ? null : [...new Set(l)];
}
const HARGA_LABEL = { total: 'Budget total', satuan: 'Harga per satuan', tamu: 'Harga per tamu' };

/* ---------- Ringkasan bersama ---------- */
function rangkum() {
  const h = Hitung.hitung(S.r), t = Hitung.tabungan(S.r);
  const p = Hitung.rencanaNabung(h.total.proj, t.total, h.total.paid, S.r.set), b = Hitung.progresBulan(S.r, h.total.proj, h.total.paid, S.r.set);
  if (p.perBulan && b.target) p.perBulan = b.target; // angka yang sama di semua halaman, tetap selama bulan berjalan
  return { h, t, p, b };
}
const perluHarga = (i, x) => !x.plan && !x.ada && !x.paid && !x.paket && !i.selesai && !(S.r[i.kat] || {}).dok;

/* ---------- Beranda ---------- */
function adegan(p) {
  const kiri = 6 + 108 * p, kanan = 284 - 108 * p, y = x => 6 + 9 * Math.sin(Math.PI * (x + 35) / 360), langkah = 2 + 9 * (1 - p);
  const bendera = Array.from({ length: 11 }, (_, i) => { const x = 18 + i * 32.4, yy = 76 + 9 * Math.sin(Math.PI * x / 360); return `<path class="bendera" style="animation-delay:${-i * .35}s" d="M${x - 8} ${yy}h16l-8 15z" fill="${['#f4c04e', '#f3bccb', '#9b4a69'][i % 3]}"/>`; }).join('');
  const b = (k, x, arah) => `<g class="b" style="transform:translate(${x}px,${y(x)}px)"><g class="lompatan"><g class="jalan jalan-${k}" style="--l:${langkah * arah}px"><svg width="70" height="72" viewBox="0 0 70 72" overflow="visible">${document.getElementById('burung-' + k).innerHTML}</svg></g></g></g>`;
  const cinta = [[172, 0], [184, 1.6], [178, 3.1]].map(([x, d]) => `<path class="cinta" style="animation-delay:${d}s" d="M${x} 62c-5-4-7-6-7-9a3.500 3.500 0 0 1 7-1 3.500 3.500 0 0 1 7 1c0 3-2 5-7 9z" fill="#f3bccb"/>`).join('');
  return `<svg class="adegan" viewBox="0 0 360 100" data-aksi="lompat" role="img" aria-label="Dua burung yang makin dekat seiring tabungan bertambah, sekarang ${Math.floor(p * 100)} persen">
    ${bendera}<path d="M0 76Q180 94 360 76" fill="none" stroke="#fff" stroke-width="2"/>${b('w', kiri, 1)}${b('p', kanan, -1)}${cinta}
    ${p >= 1 ? '<path d="M180 14c-9-7-13-11-13-16a6.500 6.500 0 0 1 13-2 6.500 6.500 0 0 1 13 2c0 5-4 9-13 16z" fill="#f4c04e"/>' : ''}</svg>`;
}
function vBeranda() {
  const { h, t, p } = rangkum(), s = S.r.set, T = h.total, d = tgl(s.tgl);
  const sisaHari = d ? selisihHari(new Date(), d) : null;
  const hitungMundur = d === null
    ? `<p class="sub" style="margin:16px 0 12px">Tanggal hari H belum diatur.</p>${tb('atur-profil', 'Atur tanggal', 'terang')}`
    : `<p class="mundur">${sisaHari > 0 ? `${ribu(sisaHari)}<small>hari lagi</small>` : sisaHari === 0 ? 'Hari ini!' : `${ribu(sisaHari)}<small>hari menikah</small>`}</p><p class="sub">${fmtTgl(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>`;

  const items = daftar(S.r, 'item'), hari = hariIni(), perhatian = [];
  items.filter(i => i.tempo && h.item[i.id].sisa > 0 && selisihHari(new Date(), tgl(i.tempo) || new Date()) <= 30).sort((a, b) => a.tempo.localeCompare(b.tempo)).slice(0, 5)
    .forEach(i => perhatian.push([`data-aksi="real" data-id="${i.id}"`, i.nama, `Sisa ${rp(h.item[i.id].sisa)}, jatuh tempo ${fmtTgl(i.tempo)}`, i.tempo < hari ? ['m', 'Terlambat'] : ['k', 'Segera']]));
  daftar(S.r, 'tugas').filter(x => !x.selesai && x.tgl && selisihHari(new Date(), tgl(x.tgl) || new Date()) <= 14).sort((a, b) => a.tgl.localeCompare(b.tgl)).slice(0, 5)
    .forEach(x => perhatian.push([`data-aksi="tugas-form" data-id="${x.id}"`, x.nama, `Target ${fmtTgl(x.tgl)}`, x.tgl < hari ? ['m', 'Terlambat'] : ['k', 'Tugas']]));
  const lebih = items.filter(i => h.item[i.id].selisih < 0 && !h.item[i.id].paket).length;
  if (lebih) perhatian.push(['data-aksi="lihat" data-ke="realisasi" data-kunci="saringReal" data-saring="lebih"', `${lebih} item melebihi budget`, 'Harga sebenarnya di atas rencana', ['m', 'Cek']]);
  const tanpa = items.filter(i => perluHarga(i, h.item[i.id])).length;
  if (tanpa) perhatian.push(['data-aksi="lihat" data-ke="budget" data-kunci="saringBudget" data-saring="kosong"', `${tanpa} item belum ada harga`, 'Total akan berubah setelah ini diisi', ['', 'Isi']]);

  const kat = daftar(S.r, 'kat').map(k => ({ k, x: h.kat[k.id] })).filter(z => z.x && z.x.plan > 0).sort((a, b) => b.x.plan - a.x.plan);
  const maks = kat.length ? kat[0].x.plan : 1, sisaBatas = n(s.batas) - T.proj;
  return `<header class="kepala"><div class="baris"><h1 class="lebar potong">${esc([s.wanita, s.pria].filter(Boolean).join(' & ') || 'Budget Nikah')}</h1>
      <a class="bulat" href="#/atur" aria-label="Pengaturan">${ik('atur')}</a></div>${hitungMundur}${adegan(p.persen)}
      <p class="kemajuan"><span>Terkumpul <b class="angka">${rp(p.tersedia)}</b></span><b>${Math.floor(p.persen * 100)}%</b></p></header>
  <div class="isi">
    <section><div class="kepala-bagian"><h2>Total budget</h2><a class="teksbtn" href="#/realisasi">Lihat realisasi</a></div>
      <p class="besar angka">${rp(T.plan)}</p>
      <div class="batang" role="img" aria-label="Sudah dibayar ${rp(T.paid)}, belum dibayar ${rp(T.sisa)}"><i class="a" style="width:${T.proj ? T.paid / T.proj * 100 : 0}%"></i><i class="b" style="width:${T.proj ? T.sisa / T.proj * 100 : 0}%"></i></div>
      <dl class="rinci"><dt class="titik" style="--w:var(--daun)">Sudah dibayar</dt><dd class="angka">${rp(T.paid)}</dd>
      <dt class="titik" style="--w:var(--mentega)">Belum dibayar</dt><dd class="angka">${rp(T.sisa)}</dd>
      <dt>Realisasi belanja</dt><dd class="angka">${rp(T.real)}</dd>
      ${T.selisih ? `<dt>${T.selisih > 0 ? 'Hemat dari rencana' : 'Lebih dari rencana'}</dt><dd class="angka ${T.selisih > 0 ? 'baik' : 'awas'}">${rp(Math.abs(T.selisih))}</dd>` : ''}
      ${T.proj !== T.plan ? `<dt>Perkiraan biaya akhir</dt><dd class="angka">${rp(T.proj)}</dd>` : ''}
      ${n(s.batas) ? `<dt>${sisaBatas >= 0 ? 'Sisa dari batas dana' : 'Melewati batas dana'}</dt><dd class="angka ${sisaBatas >= 0 ? 'baik' : 'awas'}">${rp(Math.abs(sisaBatas))}</dd>` : ''}</dl></section>
    ${ringkasNabung(p)}
    ${perhatian.length ? `<section><h2 style="margin-bottom:4px">Perlu dilihat</h2><ul class="daftar">${perhatian.map(([a, b, c, [k, l]]) => `<li><button class="tekan" ${a}><span class="lebar"><b class="potong">${esc(b)}</b><br><span class="kecil redup">${esc(c)}</span></span><span class="label ${k}">${l}</span></button></li>`).join('')}</ul></section>` : ''}
    <section><h2 style="margin-bottom:8px">Paling banyak ke mana?</h2>${kat.length ? `<ul class="daftar">${kat.slice(0, 7).map(({ k, x }) => `<li><button class="tekan" data-aksi="lihat-kat" data-id="${k.id}"><span class="lebar"><span class="baris"><span class="potong">${esc(k.ikon)} ${esc(k.nama)}</span><b class="angka">${rp(x.plan)}</b></span><span class="batang tipis"><i class="a" style="width:${Math.max(2, x.plan / maks * 100)}%"></i></span></span></button></li>`).join('')}</ul>` : kosong('Belum ada item yang punya harga.')}</section>
    <section><h2 style="margin-bottom:12px">Kesiapan</h2>${kesiapan(h, t)}</section>
  </div>`;
}
function kesiapan(h) {
  const tg = daftar(S.r, 'tugas'), dok = daftar(S.r, 'kat').filter(k => k.dok).reduce((a, k) => { const x = h.kat[k.id]; return x ? [a[0] + x.beres, a[1] + x.jml] : a; }, [0, 0]);
  const brg = [h.total.beres - dok[0], h.total.jml - dok[1]];
  return `<div class="statistik"><div><b>${brg[0]}/${brg[1]}</b><span class="kecil redup">Barang & vendor</span></div><div><b>${dok[0]}/${dok[1]}</b><span class="kecil redup">Dokumen</span></div><div><b>${tg.filter(x => x.selesai).length}/${tg.length}</b><span class="kecil redup">Tugas</span></div></div>`;
}
function ringkasNabung(p) {
  if (p.target > 0 && p.kurang === 0) return `<section class="kotak"><h2>Dana sudah cukup</h2><p class="redup" style="margin-top:6px">Tabungan sudah menutup semua perkiraan biaya. Alhamdulillah!</p></section>`;
  if (p.hari === null) return `<section class="kotak lembut"><h2>Harus nabung berapa?</h2><p style="margin:6px 0 14px">Isi tanggal hari H dulu, nanti nominal per bulan dihitung otomatis.</p>${tb('atur-profil', 'Atur tanggal')}</section>`;
  if (p.hari <= 0) return `<section class="kotak kuning"><h2>Dana masih kurang ${rp(p.kurang)}</h2><p style="margin-top:6px">Target dana lengkap ${fmtTgl(p.batas)} sudah lewat.</p></section>`;
  return `<section class="kotak lembut"><p class="kuat">Supaya cukup, nabung</p><p class="besar angka" style="color:var(--plum);margin:4px 0 6px">${rp(p.perBulan)}</p><p>per bulan sampai ${fmtTgl(p.batas)}. Masih kurang <b class="angka">${rp(p.kurang)}</b>.</p></section>`;
}

/* ---------- Susunan kelompok > kategori (dipakai Budget, Banding, Realisasi) ---------- */
function daftarGrup() {
  const g = [];
  const cari = nm => { let z = g.find(x => x.nama === nm); if (!z) g.push(z = { nama: nm, id: '', kat: [] }); return z; };
  daftar(S.r, 'kat').forEach(k => cari(k.grup || 'Lainnya').kat.push(k));
  daftar(S.r, 'grup').forEach(x => { cari(x.nama).id = x.id; });
  return g;
}
function susun(hal, { items, aktif, bawah, kanan, isi, kananGrup, kosongTampil = false, kepalaGrup = () => '', kakiGrup = () => '' }) {
  let ada = 0;
  const html = daftarGrup().map(g => {
    const kat = g.kat.map(k => {
      const it = items.filter(i => i.kat === k.id);
      if (!it.length && !kosongTampil) return '';
      ada++;
      const kunci = `${hal}:${k.id}`, buka = aktif || S.buka.has(kunci);
      return `<div class="kategori" id="kat-${k.id}"><button aria-expanded="${!!buka}" data-aksi="lipat" data-k="${kunci}" id="lipat-${k.id}"><span class="ikon" aria-hidden="true">${esc(k.ikon || '🎀')}</span><span class="lebar judul-kat"><span><b class="potong">${esc(k.nama)}</b><br><span class="kecil redup">${bawah(k, it)}</span></span>${kanan(k, it)}</span><span class="panah">${ik('bawah')}</span></button>
        ${buka ? `<div class="dalam">${isi(k, it)}</div>` : ''}</div>`;
    }).join('');
    if (!kat && !kosongTampil) return '';
    ada++;
    return `<section><div class="kepala-bagian" style="margin-bottom:2px;align-items:center"><h2 class="lebar potong">${esc(g.nama)}</h2>${kepalaGrup(g)}${kananGrup(g)}</div>${kat || '<p class="redup" style="margin-top:6px">Kelompok ini belum punya kategori.</p>'}${kakiGrup(g)}</section>`;
  }).join('');
  return { ada, html };
}
const cariKotak = (kunci, teks) => `<input type="search" id="${kunci}" data-cari="${kunci}" placeholder="${teks}" aria-label="${teks}" value="${esc(S[kunci])}">`;
const chip = (kunci, op) => `<div class="geser" id="geser">${op.map(([a, b]) => `<button class="chip" data-aksi="saring" data-kunci="${kunci}" data-saring="${a}" aria-pressed="${S[kunci] === a}">${b}</button>`).join('')}</div>`;
const mengandung = (i, q) => { q = q.trim().toLowerCase(); return !q || `${kandidat(i).map(o => `${o.nama} ${o.vendor} ${o.catatan}`).join(' ')} ${(S.r[i.kat] || {}).nama}`.toLowerCase().includes(q); };
const jumlahTeks = o => n(o.qty) && (n(o.qty) !== 1 || o.satuan) ? `${String(o.qty).replace('.', ',')}${o.satuan ? ' ' + o.satuan : '×'}` : '';
const rumus = (o, kali) => o.mode === 'tamu' ? `${rp(o.budget)} × ${ribu(kali)} tamu` : o.mode === 'satuan' ? `${rp(o.budget)} × ${String(kali).replace('.', ',')} ${esc(o.satuan)}` : '';
const sebut = i => esc(i.nama) + (i.vendor ? ` (${esc(i.vendor)})` : '');
const tombolCek = i => `<button class="cek" role="checkbox" aria-checked="${!!i.selesai}" aria-label="${esc(i.nama)} beres" data-aksi="cek" data-id="${i.id}"><span>${ik('cek')}</span></button>`;
const linkRow = (l, kanan = '') => { const u = url(l); if (!u) return ''; const o = new URL(u); return `<li class="baris"><a class="teksbtn lebar" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ik('link')}<span class="potong lebar">${esc(o.hostname.replace(/^(www|vt)\./, ''))} <span class="kecil redup">…${esc(o.pathname.replace(/\/$/, '').slice(-9))}</span></span></a>${kanan}</li>`; };
function papanTotal(h, p) {
  const batas = n(S.r.set.batas), sisa = batas - h.total.plan;
  return `<div class="papan"><div class="baris"><span>Total budget</span><b class="besar angka">${rp(h.total.plan)}</b></div><p class="kecil redup">${batas ? (sisa >= 0 ? `Sisa ${rp(sisa)} dari batas dana` : `Lewat ${rp(-sisa)} dari batas dana`) : p.perBulan && p.kurang ? `Nabung ${rp(p.perBulan)} per bulan` : 'Rencana semua belanja'}</p></div>`;
}

/* ---------- Budget (rencana) ---------- */
function barisBudget(i, x) {
  const dok = (S.r[i.kat] || {}).dok, info = [jumlahTeks(i), i.vendor].filter(Boolean).map(esc).join(' · ');
  const lab = (x.paket ? `<span class="label">Termasuk ${esc(S.r[x.paket].nama)}</span> ` : '') + (i.opsi.length > 1 ? `<span class="label">${i.opsi.length - 1} pembanding</span> ` : '') + (i.selesai && !dok ? '<span class="label h">Sudah beres</span>' : '');
  return `<li class="item ${dok && i.selesai ? 'beres' : ''}">${dok ? tombolCek(i) : ''}<button class="tekan" data-aksi="item" data-id="${i.id}"><span class="lebar"><span class="nm potong">${esc(i.nama)}</span>${i.links.length ? ' <span title="Ada link">🔗</span>' : ''}${info ? `<br><span class="kecil redup potong">${info}</span>` : ''}${lab ? `<br>${lab}` : ''}${i.catatan ? `<span class="cuplik">${esc(i.catatan)}</span>` : ''}</span><b class="angka">${x.plan ? rp(x.plan) : '<span class="redup">–</span>'}</b></button></li>`;
}
function vBudget() {
  const { h, p } = rangkum(), aktif = S.saringBudget !== 'semua' || S.cariBudget.trim();
  const items = daftar(S.r, 'item').filter(i => mengandung(i, S.cariBudget) && (S.saringBudget === 'semua' || perluHarga(i, h.item[i.id])));
  const { ada, html } = susun('budget', {
    items, aktif, kosongTampil: !aktif,
    bawah: (k, it) => k.dok ? `${it.filter(i => i.selesai).length} dari ${it.length} beres` : `${it.length} item`,
    kanan: k => `<b class="angka">${(h.kat[k.id] || {}).plan ? rp(h.kat[k.id].plan) : ''}</b>`,
    kananGrup: g => (h.grup[g.nama] || {}).plan ? `<b class="angka redup">${rp(h.grup[g.nama].plan)}</b>` : '',
    kepalaGrup: g => `<button class="bulat" data-aksi="grup-form" data-nama="${esc(g.nama)}" aria-label="Ubah kelompok ${esc(g.nama)}">${ik('ubah')}</button>`,
    kakiGrup: g => aktif ? '' : `<button class="teksbtn" style="margin-top:4px" data-aksi="kat-form" data-grup="${esc(g.nama)}">${ik('tambah')} Tambah kategori</button>`,
    isi: (k, it) => `${k.catatan ? `<p class="cuplik" style="margin-top:12px">${esc(k.catatan)}</p>` : ''}<ul class="daftar">${it.map(i => barisBudget(i, h.item[i.id])).join('')}</ul>
      ${tb('item-form', ik('tambah') + 'Tambah item', 'dua penuh', `data-kat="${k.id}" style="margin-top:10px"`)}
      ${k.links.length ? `<details style="margin-top:6px"><summary class="teksbtn">${k.links.length} link referensi</summary><ul>${k.links.map((l, i) => linkRow(l, `<button class="teksbtn kecil" data-aksi="pasang-link" data-id="${k.id}" data-i="${i}">Pasang ke item</button>`)).join('')}</ul></details>` : ''}
      <button class="teksbtn" data-aksi="kat-form" data-id="${k.id}">${ik('ubah')} Ubah kategori</button>`
  });
  return `<header class="kepala" style="padding-bottom:0"><h1>Budget</h1><p class="sub">Rencana belanja. Harga sebenarnya dicatat di Realisasi.</p></header>
  <div class="isi rapat">${papanTotal(h, p)}
    <div class="tiga">${tb('grup-form', ik('tambah') + 'Kelompok', 'dua')}${tb('kat-form', ik('tambah') + 'Kategori', 'dua')}${tb('item-form', ik('tambah') + 'Item')}</div>
    <div>${cariKotak('cariBudget', 'Cari item, toko, atau vendor')}${chip('saringBudget', [['semua', 'Semua'], ['kosong', 'Belum ada harga']])}</div>
    ${ada ? html : kosong('Tidak ada item yang cocok.', tb('saring', 'Tampilkan semua', 'dua', 'data-kunci="saringBudget" data-saring="semua"'))}</div>`;
}
function detailItem(id) {
  const i = S.r[id]; if (!i) return tutup();
  const { h } = rangkum(), x = h.item[id], k = S.r[i.kat] || {}, r = rumus(i, x.kali), cakup = i.cakup.filter(c => S.r[c]);
  bukaLembar({
    judul: i.nama, detail: { id: 'item' + id, ulang: () => detailItem(id) },
    isi: `<p class="redup" style="margin-top:-8px">${esc(k.ikon)} ${esc(k.nama || 'Tanpa kategori')}</p>
      ${x.paket ? `<p class="kotak lembut">Sudah termasuk <b>${sebut(S.r[x.paket])}</b>, jadi tidak menambah total.</p>` : ''}
      <div class="kotak"><dl class="rinci"><dt>Budget${r ? `<br><span class="kecil">${r}</span>` : ''}</dt><dd class="angka">${rp(x.plan)}</dd>
        ${jumlahTeks(i) ? `<dt>Jumlah</dt><dd>${esc(jumlahTeks(i))}</dd>` : ''}${i.vendor ? `<dt>Toko atau vendor</dt><dd class="potong">${esc(i.vendor)}</dd>` : ''}${cakup.length ? `<dt>Sudah termasuk</dt><dd class="potong">${cakup.map(c => esc(S.r[c].nama)).join(', ')}</dd>` : ''}</dl></div>
      ${i.catatan ? `<section class="kotak kuning"><div class="baris"><h3>Catatan</h3><button class="teksbtn" data-aksi="catat-item" data-id="${id}">Ubah</button></div><p class="catatan">${teksLink(i.catatan)}</p></section>` : `<button class="teksbtn" data-aksi="catat-item" data-id="${id}">${ik('catatan')} Tambah catatan</button>`}
      ${i.links.length ? `<section><h3>Link belanja</h3><ul>${i.links.map(l => linkRow(l)).join('')}</ul></section>` : ''}
      ${k.dok ? '' : `<div class="deret">${tb('ke-banding', i.opsi.length > 1 ? `Lihat ${i.opsi.length - 1} pembanding` : 'Bandingkan', 'dua', `data-id="${id}"`)}${tb('ke-real', 'Catat realisasi', 'dua', `data-id="${id}"`)}</div>`}`,
    kaki: tb('item-hapus', 'Hapus', 'bahaya', `data-id="${id}"`) + tb('item-form', 'Ubah', '', `data-id="${id}"`)
  });
}
function formCatatItem(id) {
  const i = S.r[id];
  bukaLembar({
    judul: `Catatan ${i.nama}`, isi: F.area('catatan', 'Catatan', i.catatan, 'rows="6" placeholder="Warna, ukuran, atau pesan untuk pasangan"'),
    simpan(v) { simpan(ubah(id, { catatan: v.catatan.trim() }), 'Catatan disimpan'); detailItem(id); }
  });
}

/* Satu formulir untuk item budget dan pembanding.
   id saja = ubah item. id + oid = ubah pembanding. banding = tambah dari menu Banding. */
function formItem({ id, oid, kat, banding, lawan }) {
  const slot = id && S.r[id], aktif = !oid || (slot && slot.pilih === oid), asal = lawan && S.r[lawan];
  const o = slot ? (oid ? kandidat(slot).find(z => z.id === oid) : ambil(slot)) : ambil(asal ? { nama: asal.nama, mode: asal.mode, qty: asal.qty, satuan: asal.satuan } : {});
  const semuaKat = daftar(S.r, 'kat').filter(k => !banding || !k.dok), katIni = (slot || asal || {}).kat || kat || (semuaKat[0] || {}).id;
  if (!katIni) return toast('Buat kategori dulu.');
  const saudara = k => daftar(S.r, 'item').filter(i => i.kat === k), lain = daftar(S.r, 'item').filter(z => z.id !== id && z.id !== lawan && !(S.r[z.kat] || {}).dok);
  const urutKat = daftar(S.r, 'kat').sort((a, b) => (b.grup === (S.r[katIni] || {}).grup) - (a.grup === (S.r[katIni] || {}).grup));
  const pilihLawan = k => `<option value="">Tidak ada, masukkan sebagai item baru di Budget</option>${saudara(k).map(i => `<option value="${i.id}" ${i.id === lawan ? 'selected' : ''}>${esc(i.nama)}${i.vendor ? ` (${esc(i.vendor)})` : ''}, ${rp(i.budget)}</option>`).join('')}`;
  bukaLembar({
    judul: oid && !aktif ? 'Ubah pembanding' : slot ? 'Ubah item' : banding ? 'Tambah pembanding' : 'Item baru',
    isi: (slot && oid ? '' : F.pilih('kat', 'Kategori', katIni, semuaKat.map(k => [k.id, `${k.ikon || ''} ${k.nama}`])))
      + F.teks('nama', 'Nama item', o.nama, 'maxlength="100"')
      + (banding ? `<label class="isian"><span>Dibandingkan dengan</span><select name="lawan" id="f-lawan" ${lawan ? 'data-diatur' : ''}>${pilihLawan(katIni)}</select></label>` : '')
      + F.teks('vendor', 'Toko atau vendor', o.vendor, 'maxlength="100"')
      + F.radio('mode', 'Cara menghitung harga', o.mode, [['total', 'Total'], ['satuan', 'Per satuan'], ['tamu', 'Per tamu']])
      + F.uang('budget', `<span id="lb-budget">${HARGA_LABEL[o.mode] || HARGA_LABEL.total}</span>`, o.budget)
      + `<div class="dua-kolom">${F.teks('qty', 'Jumlah', o.qty == null ? '' : String(o.qty).replace('.', ','), 'inputmode="decimal"')}${F.teks('satuan', 'Satuan', o.satuan, 'placeholder="buah, gr, lembar" maxlength="20"')}</div>`
      + '<p class="kecil redup" id="hasil-harga" aria-live="polite"></p>'
      + F.area('links', 'Link belanja (satu link per baris)', o.links.join('\n'), 'inputmode="url" autocapitalize="off" spellcheck="false"') + F.area('catatan', 'Catatan', o.catatan)
      + F.radio('nilai', 'Seberapa suka?', n(o.nilai), [[0, 'Belum'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5 ♥']])
      + `<details ${o.cakup.length ? 'open' : ''}><summary class="teksbtn">Ini paket? Centang yang sudah termasuk</summary><p class="kecil redup" style="margin-bottom:8px">Item yang dicentang tidak dihitung lagi di total budget.</p>${urutKat.map(k => { const a = lain.filter(z => z.kat === k.id); return a.length ? `<h3 style="margin-top:10px">${esc(k.nama)}</h3>${a.map(z => `<label class="centang"><input type="checkbox" name="cakup" value="${z.id}" ${o.cakup.includes(z.id) ? 'checked' : ''}><span class="potong">${esc(z.nama)}</span></label>`).join('')}` : ''; }).join('')}</details>`,
    kaki: oid && !aktif ? tb('opsi-hapus', 'Hapus', 'bahaya', `data-id="${id}" data-o="${esc(oid)}"`) : '',
    simpan(v, fd) {
      const links = bacaLink(v.links), qty = v.qty.trim() ? Number(v.qty.trim().replace(',', '.')) : null;
      if (!v.nama.trim()) return 'Nama item masih kosong.';
      if (!links) return 'Ada link yang tidak valid. Tulis satu link per baris.';
      if (qty !== null && !(qty >= 0)) return 'Jumlah harus berupa angka.';
      const f = { nama: v.nama.trim(), vendor: v.vendor.trim(), mode: v.mode, budget: angka(v.budget), qty, satuan: v.satuan.trim(), links, catatan: v.catatan.trim(), nilai: n(v.nilai), cakup: fd.getAll('cakup') };
      if (slot && !S.r[id]) return 'Item ini baru saja dihapus.';
      if (slot && !aktif) { tutup(); return void simpan(ubah(id, { opsi: S.r[id].opsi.map(z => z.id === oid ? { id: oid, ...f } : z) }), 'Pembanding disimpan'); }
      if (slot) { simpan(ubah(id, oid ? f : { ...f, kat: v.kat }), 'Item disimpan'); return void (oid ? tutup() : detailItem(id)); }
      S.buka.add('budget:' + v.kat).add('banding:' + v.kat); tutup();
      const t = banding && S.r[v.lawan];
      if (t) return void simpan(ubah(v.lawan, { opsi: [...kandidat(t), { id: idBaru('o'), ...f }], pilih: t.opsi.length ? t.pilih : 'awal' }), 'Pembanding ditambahkan', true);
      simpan({ [idBaru('i')]: { t: 'item', kat: v.kat, ...f, real: null, tempo: '', opsi: [], pilih: '', bayar: [], selesai: false, u: urutBaru('item', z => z.kat === v.kat) } }, 'Item masuk ke Budget', true);
    }
  });
  if (banding) $('[name=kat]', lembar).addEventListener('change', e => { $('#f-lawan').innerHTML = pilihLawan(e.target.value); delete $('#f-lawan').dataset.diatur; tebakLawan(); });
  hitungForm();
}
// Nama yang mirip langsung dipasangkan, misalnya "Sejadah" dengan "Sejadah couple".
function tebakLawan() {
  const sel = $('#f-lawan'); if (!sel || 'diatur' in sel.dataset) return;
  const nm = $('[name=nama]', lembar).value.trim().toLowerCase(), k = $('[name=kat]', lembar).value;
  const semua = daftar(S.r, 'item').filter(i => i.kat === k).map(i => [i.id, i.nama.toLowerCase()]);
  const cocok = semua.find(([, b]) => b === nm) || (nm.length > 2 && semua.find(([, b]) => b.startsWith(nm) || nm.startsWith(b)));
  sel.value = cocok ? cocok[0] : '';
}
function hitungForm() {
  const f = $('form', lembar), el = $('#hasil-harga'); if (!f || !el) return;
  const v = Object.fromEntries(new FormData(f)), b = angka(v.budget), q = Number(String(v.qty).replace(',', '.')) || 0, tamu = Hitung.jumlahTamu(S.r);
  $('#lb-budget').textContent = HARGA_LABEL[v.mode];
  el.textContent = v.mode === 'satuan' ? `Total: ${rp(b * (q || 1))}` : v.mode === 'tamu' ? (tamu ? `Total: ${rp(b * tamu)} untuk ${ribu(tamu)} tamu` : 'Jumlah tamu belum diisi. Atur di menu Tamu.') : q > 1 && b ? `Sekitar ${rp(b / q)} per ${v.satuan.trim() || 'buah'}` : '';
}
const IKON = ['💍', '💎', '🕌', '👗', '👜', '👠', '🧴', '💄', '🛁', '👰', '🤵', '🏛️', '🌸', '📸', '🍽️', '🎂', '💌', '🎁', '🚗', '🏠', '🛏️', '🎀', '🎵', '✈️', '🧕', '🪞'];
function formKat(id, grup) {
  const g = daftarGrup().map(x => x.nama), k = S.r[id] || { nama: '', ikon: '🎀', grup: grup || g[0], links: [], catatan: '', dok: false };
  if (!g.length) return toast('Buat kelompok dulu.');
  bukaLembar({
    judul: id ? 'Ubah kategori' : 'Kategori baru',
    isi: F.pilih('grup', 'Kelompok', k.grup, g.map(x => [x, x])) + F.teks('nama', 'Nama kategori', k.nama, 'maxlength="60"') + F.radio('ikon', 'Ikon', k.ikon, (IKON.includes(k.ikon) ? IKON : [k.ikon, ...IKON]).map(x => [x, x]), 'ikon-pilih')
      + F.area('links', 'Link referensi (satu link per baris)', k.links.join('\n'), 'autocapitalize="off" spellcheck="false"') + F.area('catatan', 'Catatan', k.catatan)
      + `<label class="centang"><input type="checkbox" name="dok" ${k.dok ? 'checked' : ''}><span>Hanya checklist, harga boleh kosong</span></label>`,
    kaki: id ? tb('kat-hapus', 'Hapus', 'bahaya', `data-id="${id}"`) : '',
    simpan(v) {
      const links = bacaLink(v.links);
      if (!v.nama.trim()) return 'Nama kategori masih kosong.';
      if (!links) return 'Ada link yang tidak valid. Tulis satu link per baris.';
      const f = { nama: v.nama.trim(), ikon: v.ikon || '🎀', grup: v.grup, links, catatan: v.catatan.trim(), dok: !!v.dok }, b = id || idBaru('k');
      S.buka.add('budget:' + b); tutup();
      simpan(id && S.r[id] ? ubah(id, f) : { [b]: { t: 'kat', u: urutBaru('kat'), ...f } }, 'Kategori disimpan');
    }
  });
}
function formGrup(lama) {
  const g = daftarGrup().find(x => x.nama === lama);
  bukaLembar({
    judul: g ? 'Ubah kelompok' : 'Kelompok baru',
    isi: F.teks('nama', 'Nama kelompok', g ? g.nama : '', 'maxlength="60" placeholder="Bulan madu"') + '<p class="kecil redup">Kelompok berisi beberapa kategori, misalnya Mahar & Seserahan.</p>',
    kaki: g ? tb('grup-hapus', 'Hapus', 'bahaya', `data-nama="${esc(g.nama)}"`) : '',
    simpan(v) {
      const nm = v.nama.trim();
      if (!nm) return 'Nama kelompok masih kosong.';
      if (nm !== lama && daftarGrup().some(x => x.nama.toLowerCase() === nm.toLowerCase() && x !== g && x.nama !== lama)) return 'Kelompok dengan nama itu sudah ada.';
      const p = { [(g && g.id) || idBaru('gr')]: { t: 'grup', nama: nm, u: (g && g.id && S.r[g.id].u) || urutBaru('grup') } };
      if (g) g.kat.forEach(k => Object.assign(p, ubah(k.id, { grup: nm })));
      tutup(); simpan(p, g ? 'Kelompok disimpan' : 'Kelompok ditambahkan');
    }
  });
}

/* ---------- Banding ---------- */
function kartuBanding(i, h) {
  const x = h.item[i.id], semua = kandidat(i), T = h.total.plan;
  const isi = semua.map(o => ({ o, total: Math.round(Hitung.pengali(o, h.tamu) * n(o.budget)), efek: Hitung.hitung(S.r, { [i.id]: o }).total.plan })), berharga = isi.filter(z => z.total > 0), murah = Math.min(...berharga.map(z => z.total));
  const dipakai = semua.length > 1 ? i.pilih : 'awal';
  return `<div class="slot" id="slot-${i.id}"><div class="baris"><h3 class="lebar potong">${esc(i.nama)}</h3><button class="teksbtn" data-aksi="banding-form" data-id="${i.id}">${ik('tambah')} Pembanding</button></div>
    ${x.paket ? `<p class="kecil redup">Sudah termasuk ${sebut(S.r[x.paket])}, jadi tidak menambah total.</p>` : ''}
    ${isi.map(({ o, total, efek }) => { const pakai = o.id === dipakai, d = efek - T; return `<label class="opsi"><input type="radio" name="pilih-${i.id}" id="pilih-${i.id}-${esc(o.id)}" data-ubah="pilih" data-id="${i.id}" value="${esc(o.id)}" ${pakai ? 'checked' : ''}>
      <div><span class="baris" style="align-items:flex-start"><b class="lebar potong">${esc(o.nama)}</b><b class="angka">${total ? rp(total) : 'Belum ada harga'}</b></span>
      ${o.vendor || jumlahTeks(o) ? `<span class="kecil redup potong">${[o.vendor, jumlahTeks(o)].filter(Boolean).map(esc).join(' · ')}</span>` : ''}${rumus(o, Hitung.pengali(o, h.tamu)) ? `<span class="kecil redup">${rumus(o, Hitung.pengali(o, h.tamu))}</span>` : ''}
      <span>${pakai ? '<span class="label">Dipakai di Budget</span> ' : ''}${berharga.length > 1 && total ? (total === murah ? '<span class="label h">Termurah</span> ' : `<span class="label m">Lebih mahal ${rp(total - murah)}</span> `) : ''}${hati(o.nilai)}</span>
      ${o.catatan ? `<span class="cuplik">${esc(o.catatan)}</span>` : ''}${o.cakup.some(c => S.r[c]) ? `<span class="kecil">Sudah termasuk: ${o.cakup.filter(c => S.r[c]).map(c => esc(S.r[c].nama)).join(', ')}</span>` : ''}
      ${pakai ? '' : `<span class="kecil">Kalau dipilih, total budget <b class="angka">${rp(efek)}</b>${d ? ` <span class="angka ${d < 0 ? 'baik' : 'awas'}">(${tanda(d)})</span>` : ''}</span>`}
      <span class="alat">${o.links.map(l => url(l)).filter(Boolean).slice(0, 3).map((l, j, a) => `<a class="teksbtn" href="${esc(l)}" target="_blank" rel="noopener noreferrer">${ik('link')} Link${a.length > 1 ? ' ' + (j + 1) : ''}</a>`).join('')}<button class="teksbtn" data-aksi="opsi-form" data-id="${i.id}" data-o="${esc(o.id)}">${ik('ubah')} Ubah</button></span></div></label>`; }).join('')}</div>`;
}
function vBanding() {
  const { h, p } = rangkum(), aktif = S.saringBanding !== 'semua' || S.cariBanding.trim();
  const items = daftar(S.r, 'item').filter(i => !(S.r[i.kat] || {}).dok && mengandung(i, S.cariBanding) && (S.saringBanding === 'semua' || i.opsi.length > 1));
  const { ada, html } = susun('banding', {
    items, aktif,
    bawah: (k, it) => { const b = it.filter(i => i.opsi.length > 1).length; return `${it.length} item${b ? `, ${b} dibandingkan` : ''}`; },
    kanan: k => `<b class="angka">${(h.kat[k.id] || {}).plan ? rp(h.kat[k.id].plan) : ''}</b>`,
    kananGrup: g => (h.grup[g.nama] || {}).plan ? `<b class="angka redup">${rp(h.grup[g.nama].plan)}</b>` : '',
    isi: (k, it) => `${it.map(i => kartuBanding(i, h)).join('')}${tb('banding-form', ik('tambah') + 'Tambah item', 'dua penuh', `data-kat="${k.id}" style="margin-top:14px"`)}`
  });
  return `<header class="kepala" style="padding-bottom:0"><h1>Banding</h1><p class="sub">Item dari Budget ada di sini. Yang kamu pilih langsung dipakai di Budget.</p></header>
  <div class="isi rapat">${papanTotal(h, p)}<div>${cariKotak('cariBanding', 'Cari item, toko, atau vendor')}${chip('saringBanding', [['semua', 'Semua'], ['banding', 'Ada pembanding']])}</div>
    ${ada ? html : kosong(S.saringBanding === 'banding' && !S.cariBanding ? 'Belum ada item yang punya pembanding.' : 'Tidak ada item yang cocok.', tb('saring', 'Tampilkan semua', 'dua', 'data-kunci="saringBanding" data-saring="semua"'))}</div>`;
}
// Data kandidat yang dipilih menggantikan data item di Budget; yang lama tetap tersimpan sebagai pembanding.
function pilihKandidat(id, oid) {
  const semua = kandidat(S.r[id]), o = semua.find(z => z.id === oid); if (!o) return;
  const lama = rangkum().h.total.plan;
  const p = ubah(id, { ...ambil(o), opsi: semua, pilih: oid }), d = Hitung.hitung({ ...S.r, ...p }).total.plan - lama;
  simpan(p, d ? `Budget ${d > 0 ? 'naik' : 'turun'} ${rp(Math.abs(d))}` : 'Item di Budget diganti', true);
}

/* ---------- Realisasi ---------- */
function barisReal(i, x) {
  const dok = (S.r[i.kat] || {}).dok, lab = [];
  if (x.paket) lab.push(`<span class="label">Termasuk ${esc(S.r[x.paket].nama)}</span>`);
  if (x.paid > 0 && x.sisa > 0) lab.push(`<span class="label k">Sisa ${rp(x.sisa)}</span>`);
  if (x.proj && !x.sisa) lab.push('<span class="label h">Lunas</span>');
  if (i.tempo && x.sisa > 0) lab.push(`<span class="label ${i.tempo < hariIni() ? 'm' : ''}">Tempo ${fmtTgl(i.tempo, { day: 'numeric', month: 'short' })}</span>`);
  return `<li class="item ${i.selesai ? 'beres' : ''}">${tombolCek(i)}<button class="tekan" data-aksi="real" data-id="${i.id}"><span class="lebar"><span class="nm potong">${esc(i.nama)}</span>${i.vendor ? `<br><span class="kecil redup potong">${esc(i.vendor)}</span>` : ''}${lab.length ? `<br>${lab.join(' ')}` : ''}</span>
    <span style="text-align:right">${dok && !x.plan && !x.real ? '' : `<b class="angka">${x.real ? rp(x.real) : x.ada ? 'Gratis' : '<span class="redup">–</span>'}</b><br><span class="kecil redup angka">rencana ${rp(x.plan)}</span>${x.ada && x.selisih ? `<br><span class="kecil angka ${x.selisih > 0 ? 'baik' : 'awas'}">${x.selisih > 0 ? 'hemat' : 'lebih'} ${rp(Math.abs(x.selisih))}</span>` : ''}`}</span></button></li>`;
}
function vReal() {
  const { h } = rangkum(), T = h.total, f = S.saringReal, aktif = f !== 'semua' || S.cariReal.trim();
  const items = daftar(S.r, 'item').filter(i => { const x = h.item[i.id]; return mengandung(i, S.cariReal) && { semua: true, belum: !i.selesai && !x.paket, sisa: x.paid > 0 && x.sisa > 0, beres: i.selesai, lebih: x.selisih < 0 && !x.paket }[f]; });
  const { ada, html } = susun('real', {
    items, aktif,
    bawah: (k, it) => `${it.filter(i => i.selesai).length} dari ${it.length} beres`,
    kanan: k => { const x = h.kat[k.id]; return x && (x.plan || x.real) ? `<span class="duo"><b class="angka">${rp(x.real)}</b> <span class="kecil redup angka">dari ${rp(x.plan)}</span><span class="batang tipis"><i class="${x.real > x.plan ? 'm' : 'a'}" style="width:${x.plan ? Math.min(100, x.real / x.plan * 100) : 100}%"></i></span></span>` : ''; },
    kananGrup: g => { const x = h.grup[g.nama]; return x && x.real ? `<b class="angka redup">${rp(x.real)}</b>` : ''; },
    isi: (k, it) => `<ul class="daftar">${it.map(i => barisReal(i, h.item[i.id])).join('')}</ul>`
  });
  return `<header class="kepala" style="padding-bottom:0"><h1>Realisasi</h1><p class="sub">Centang item yang sudah dibeli, lalu isi harga sebenarnya.</p></header>
  <div class="isi rapat"><div class="papan"><dl class="papan3"><div><dt>Rencana</dt><dd class="angka">${rp(T.plan)}</dd></div><div><dt>Realisasi</dt><dd class="angka">${rp(T.real)}</dd></div><div><dt>${T.selisih < 0 ? 'Lebih' : 'Hemat'}</dt><dd class="angka">${rp(Math.abs(T.selisih))}</dd></div></dl></div>
    <dl class="rinci"><dt>Sudah dibayar</dt><dd class="angka">${rp(T.paid)}</dd><dt>Belum dibayar</dt><dd class="angka">${rp(T.sisa)}</dd></dl>
    <div>${cariKotak('cariReal', 'Cari item, toko, atau vendor')}${chip('saringReal', [['semua', 'Semua'], ['belum', 'Belum beres'], ['sisa', 'Belum lunas'], ['beres', 'Beres'], ['lebih', 'Lebih dari rencana']])}</div>
    ${ada ? html : kosong('Tidak ada item yang cocok.', tb('saring', 'Tampilkan semua', 'dua', 'data-kunci="saringReal" data-saring="semua"'))}</div>`;
}
function detailReal(id) {
  const i = S.r[id]; if (!i) return tutup();
  const x = rangkum().h.item[id], lunas = x.proj && !x.sisa;
  bukaLembar({
    judul: i.nama, detail: { id: 'real' + id, ulang: () => detailReal(id) },
    isi: `${i.vendor ? `<p class="redup" style="margin-top:-8px">${esc(i.vendor)}</p>` : ''}
      <div class="kotak"><dl class="rinci"><dt>Rencana</dt><dd class="angka">${rp(x.plan)}</dd><dt>Harga sebenarnya</dt><dd class="angka">${x.ada ? rp(i.real) : 'Belum ada'}</dd>
        ${x.ada && x.selisih ? `<dt>${x.selisih > 0 ? 'Hemat' : 'Lebih dari rencana'}</dt><dd class="angka ${x.selisih > 0 ? 'baik' : 'awas'}">${rp(Math.abs(x.selisih))}</dd>` : ''}
        <dt>Sudah dibayar</dt><dd class="angka">${rp(x.paid)}</dd><dt>Sisa pembayaran</dt><dd class="angka">${lunas ? '<span class="label h">Lunas</span>' : rp(x.sisa)}</dd>${i.tempo ? `<dt>Jatuh tempo</dt><dd>${fmtTgl(i.tempo)}</dd>` : ''}</dl></div>
      ${lunas ? '' : `<div class="deret">${tb('beli-form', x.paid ? 'Lunasi' : 'Sudah dibeli', '', `data-id="${id}"`)}${tb('bayar-form', x.paid ? 'Catat pembayaran' : 'Catat DP', 'dua', `data-id="${id}"`)}</div>`}
      ${i.bayar.length ? `<section><h3>Riwayat pembayaran</h3><ul class="daftar">${i.bayar.map(b => `<li class="baris"><span class="lebar potong">${esc(b.ket || 'Pembayaran')}<br><span class="kecil redup">${fmtTgl(b.tgl)}</span></span><b class="angka">${rp(b.jml)}</b><button class="bulat" data-aksi="bayar-hapus" data-id="${id}" data-b="${esc(b.id)}" aria-label="Hapus pembayaran">${ik('hapus')}</button></li>`).join('')}</ul></section>` : ''}`,
    kaki: tb('real-form', 'Ubah harga atau jatuh tempo', 'dua', `data-id="${id}"`)
  });
}
function formReal(id) {
  const i = S.r[id];
  bukaLembar({
    judul: 'Harga dan jatuh tempo',
    isi: `<p class="redup">${esc(i.nama)}, rencana ${rp(rangkum().h.item[id].plan)}</p>` + F.uang('real', 'Harga sebenarnya (kosongkan kalau belum pasti)', i.real ?? 0, i.real === 0 ? 'data-nol' : '') + F.tgl('tempo', 'Jatuh tempo pembayaran', i.tempo),
    simpan(v) { simpan(ubah(id, { real: v.real ? angka(v.real) : null, tempo: v.tempo }), 'Realisasi disimpan'); detailReal(id); }
  });
}
function formBeli(id) {
  const i = S.r[id], x = rangkum().h.item[id];
  bukaLembar({
    judul: x.paid ? 'Lunasi pembayaran' : 'Sudah dibeli',
    isi: `<p class="redup">${esc(i.nama)}, rencana ${rp(x.plan)}${x.paid ? `, sudah dibayar ${rp(x.paid)}` : ''}</p>` + F.uang('real', 'Harga sebenarnya', x.proj) + F.tgl('tgl', 'Tanggal bayar', hariIni()),
    simpan(v) {
      const real = angka(v.real), kurang = real - x.paid;
      if (!v.real) return 'Isi harga sebenarnya. Tulis 0 kalau gratis.';
      if (kurang < 0) return `Harga lebih kecil dari yang sudah dibayar (${rp(x.paid)}).`;
      const bayar = kurang ? [...i.bayar, { id: idBaru('b'), jml: kurang, tgl: v.tgl || hariIni(), ket: x.paid ? 'Pelunasan' : 'Lunas', auto: !x.paid }] : i.bayar;
      tutup(); simpan(ubah(id, { real, bayar, selesai: true }), real < x.plan ? `Hemat ${rp(x.plan - real)}!` : real > x.plan && x.plan ? `Lebih ${rp(real - x.plan)} dari rencana` : 'Pembelian dicatat', true);
    }
  });
}
function formBayar(id) {
  const i = S.r[id], x = rangkum().h.item[id];
  bukaLembar({
    judul: x.paid ? 'Catat pembayaran' : 'Catat DP',
    isi: `<p class="redup">${esc(i.nama)}, sisa ${rp(x.sisa)}</p>` + F.uang('jml', 'Jumlah dibayar', 0) + F.tgl('tgl', 'Tanggal bayar', hariIni()) + F.teks('ket', 'Keterangan', x.paid ? 'Cicilan' : 'DP') + F.uang('real', 'Harga deal dengan vendor', x.ada ? x.real : x.plan) + F.tgl('tempo', 'Jatuh tempo sisa pembayaran', i.tempo),
    simpan(v) {
      const jml = angka(v.jml), real = v.real ? angka(v.real) : null;
      if (!jml) return 'Isi jumlah yang dibayar.';
      const lunas = real !== null && x.paid + jml >= real;
      simpan(ubah(id, { bayar: [...i.bayar, { id: idBaru('b'), jml, tgl: v.tgl || hariIni(), ket: v.ket.trim() }], real, tempo: lunas ? '' : v.tempo, selesai: i.selesai || lunas }), lunas ? 'Lunas!' : 'Pembayaran dicatat');
      detailReal(id);
    }
  });
}

/* ---------- Nabung ---------- */
function teksKalkulator(p) {
  const x = S.kalkulator;
  if (!x) return '<p class="redup">Isi nominal yang sanggup ditabung tiap bulan.</p>';
  if (!p.kurang) return '<p>Dana sudah cukup.</p>';
  const bulan = Math.ceil(p.kurang / x), s = new Date(), t = new Date(s.getFullYear(), s.getMonth() + bulan, 1);
  let a = bulan > 600 ? '<p>Butuh lebih dari 50 tahun. Coba nominal yang lebih besar.</p>' : `<p>Dana lengkap dalam <b>${bulan} bulan</b>, sekitar ${fmtTgl(t, { month: 'long', year: 'numeric' })}.</p>`;
  if (p.hari > 0) { const kurang = p.kurang - x * Math.floor(p.hari / 30.4375); a += kurang > 0 ? `<p class="awas">Sampai ${fmtTgl(p.batas)} masih kurang <b class="angka">${rp(kurang)}</b>.</p>` : `<p class="baik">Cukup sebelum ${fmtTgl(p.batas)}${kurang < 0 ? `, dengan sisa <b class="angka">${rp(-kurang)}</b>` : ''}.</p>`; }
  return a;
}
function vNabung() {
  const { h, t, p, b } = rangkum(), bln = d => fmtTgl(d, { month: 'long', year: 'numeric' });
  const riw = daftar(S.r, 'nabung').sort((x, y) => String(y.tgl).localeCompare(String(x.tgl)) || y.id.localeCompare(x.id)), grup = {};
  riw.forEach(x => { (grup[String(x.tgl).slice(0, 7)] ||= []).push(x); });
  const nilai = x => x.arah === 'tarik' ? -n(x.jml) : n(x.jml), jml = a => a.reduce((s, x) => s + nilai(x), 0), maks = Math.max(1, ...Object.values(grup).map(jml));
  return `<header class="kepala"><h1>Tabungan</h1><p class="besar angka" style="color:var(--mentega);margin-top:12px">${rp(t.total)}</p><p class="sub">${Math.floor(p.persen * 100)}% dari kebutuhan ${rp(p.target)}</p>
    <div class="batang" style="background:var(--plum-tua)"><i class="b" style="width:${p.persen * 100}%"></i></div><div class="deret" style="padding-bottom:8px">${tb('nabung-form', ik('tambah') + 'Catat tabungan', 'terang')}</div></header>
  <div class="isi">
    ${h.total.paid > t.total ? `<p class="kotak kuning">Yang sudah dibayar (${rp(h.total.paid)}) lebih besar dari tabungan tercatat. Catat juga uang masuknya supaya hitungannya pas.</p>` : ''}
    <section><h2 style="margin-bottom:10px">Progress ${esc(bln(new Date()))}</h2><div class="baris"><b class="angka">${rp(b.masuk)}</b>${b.target ? `<span class="redup angka">target ${rp(b.target)}</span>` : ''}</div>
      ${b.target ? `<div class="batang"><i class="a" style="width:${Math.min(100, Math.max(0, b.masuk / b.target * 100))}%"></i></div><p>${b.masuk >= b.target ? '<b class="baik">Target bulan ini tercapai!</b>' : `Kurang <b class="angka">${rp(b.target - b.masuk)}</b> lagi bulan ini.`}</p>` : p.hari === null ? '<p class="redup" style="margin-top:6px">Atur tanggal hari H supaya target per bulan muncul.</p>' : ''}</section>
    ${p.hari > 0 && p.kurang ? `<section class="kotak lembut"><p class="kuat">Masih kurang</p><p class="besar angka" style="color:var(--plum);margin:4px 0 6px">${rp(p.kurang)}</p><p>sampai ${fmtTgl(p.batas)}, sekitar <b class="angka">${rp(p.perMinggu)}</b> per minggu.</p></section>` : ringkasNabung(p)}
    <section><h2>Catatan tabungan</h2>${riw.length ? Object.entries(grup).map(([k, a]) => `<div style="margin-top:14px"><div class="baris"><h3>${esc(bln(k + '-01')) || 'Tanpa tanggal'}</h3><b class="angka">${rp(jml(a))}</b></div><div class="batang tipis"><i class="a" style="width:${Math.max(0, jml(a) / maks * 100)}%"></i></div><ul class="daftar">${a.map(x => `<li><button class="tekan" data-aksi="nabung-form" data-id="${x.id}"><span class="lebar potong">${esc(x.ket || (x.arah === 'tarik' ? 'Tarik uang' : 'Setoran'))}<br><span class="kecil redup">${fmtTgl(x.tgl)}, ${esc(nama(x.siapa))}</span></span><b class="angka ${x.arah === 'tarik' ? 'awas' : 'baik'}">${tanda(nilai(x))}</b></button></li>`).join('')}</ul></div>`).join('') : kosong('Belum ada tabungan yang dicatat.')}</section>
    <section class="kotak"><h2 style="margin-bottom:12px">Kalau nabung segini?</h2><label class="isian"><span>Nominal per bulan</span><span class="uang"><i>Rp</i><input id="kalk" data-uang data-ketik="kalk" inputmode="numeric" placeholder="0" value="${S.kalkulator ? ribu(S.kalkulator) : ''}"></span></label><div id="kalk-hasil" style="margin-top:12px;display:grid;gap:6px" aria-live="polite">${teksKalkulator(p)}</div></section>
    <section><h2 style="margin-bottom:12px">Posisi uang</h2><dl class="rinci"><dt>Tabungan terkumpul</dt><dd class="angka">${rp(t.total)}</dd><dt>Sudah dipakai bayar</dt><dd class="angka">${rp(-h.total.paid)}</dd><dt class="kuat">Uang tersisa</dt><dd class="angka ${t.total < h.total.paid ? 'awas' : ''}">${rp(t.total - h.total.paid)}</dd></dl></section></div>`;
}
function formNabung(id) {
  const x = S.r[id] || { jml: 0, tgl: hariIni(), siapa: 'w', arah: 'setor', ket: '' };
  bukaLembar({
    judul: id ? 'Ubah catatan tabungan' : 'Catat tabungan',
    isi: F.radio('arah', 'Jenis', x.arah, [['setor', 'Uang masuk'], ['tarik', 'Uang ditarik']]) + F.uang('jml', 'Jumlah', x.jml) + F.radio('siapa', 'Dari siapa', x.siapa, [['w', nama('w')], ['p', nama('p')], ['lain', 'Keluarga/lainnya']]) + F.tgl('tgl', 'Tanggal', x.tgl) + F.teks('ket', 'Keterangan', x.ket, 'placeholder="Gaji bulan ini"')
      + '<p class="kecil redup">Pembayaran belanja tidak perlu dicatat sebagai uang ditarik. Itu sudah dihitung dari menu Realisasi.</p>',
    kaki: id ? tb('hapus-catatan', 'Hapus', 'bahaya', `data-id="${id}"`) : '',
    simpan(v) {
      if (!angka(v.jml)) return 'Isi jumlahnya.';
      tutup(); simpan({ [id || idBaru('n')]: { t: 'nabung', jml: angka(v.jml), tgl: v.tgl || hariIni(), siapa: v.siapa, arah: v.arah, ket: v.ket.trim() } }, id ? 'Disimpan' : v.arah === 'setor' ? 'Tabungan bertambah!' : 'Penarikan dicatat');
    }
  });
}

/* ---------- Lainnya ---------- */
const kepalaKecil = (j, sub = '') => `<header class="kepala"><div class="baris" style="justify-content:flex-start;align-items:center"><a class="bulat" style="margin-left:-10px" href="#/lain" aria-label="Kembali">${ik('kiri')}</a><h1>${j}</h1></div>${sub ? `<p class="sub">${sub}</p>` : ''}</header>`;
const TEKS_SYNC = { lokal: 'Data hanya di HP ini', menyambung: 'Menyambungkan…', tersambung: 'Tersinkron berdua', mengirim: 'Mengirim perubahan…', offline: 'Offline, dikirim saat online', gagal: 'Sinkronisasi bermasalah' };
function vLain() {
  const tg = daftar(S.r, 'tugas'), tm = daftar(S.r, 'tamu'), ct = daftar(S.r, 'catatan');
  const k = (h, i, a, b) => `<a href="#/${h}">${ik(i)}<b>${a}</b><span class="kecil redup">${b}</span></a>`;
  return `<header class="kepala"><h1>Lainnya</h1></header><div class="isi"><div class="navkotak">${k('tugas', 'tugas', 'Tugas', `${tg.filter(x => !x.selesai).length} belum selesai`)}${k('tamu', 'tamu', 'Tamu', tm.length ? `${tm.length} undangan` : 'Daftar undangan')}${k('catatan', 'catatan', 'Catatan', ct.length ? `${ct.length} catatan` : 'Ide dan hasil survei')}${k('atur', 'atur', 'Pengaturan', TEKS_SYNC[Sync.status])}</div>
    ${tb('bagikan', ik('bagi') + 'Bagikan ringkasan budget', 'dua penuh')}</div>`;
}
function vTugas() {
  const tg = daftar(S.r, 'tugas'), hari = hariIni();
  const urut = a => a.sort((x, y) => (x.tgl || '9').localeCompare(y.tgl || '9') || n(x.u) - n(y.u));
  const baris = x => `<li class="item ${x.selesai ? 'beres' : ''}"><button class="cek" role="checkbox" aria-checked="${!!x.selesai}" aria-label="${esc(x.nama)} selesai" data-aksi="tugas-cek" data-id="${x.id}"><span>${ik('cek')}</span></button><button class="tekan" data-aksi="tugas-form" data-id="${x.id}"><span class="lebar"><span class="nm potong">${esc(x.nama)}</span>${x.tgl ? `<br><span class="kecil ${!x.selesai && x.tgl < hari ? 'awas' : 'redup'}">${fmtTgl(x.tgl)}</span>` : ''}${x.catatan ? `<br><span class="kecil redup potong">${esc(x.catatan)}</span>` : ''}</span></button></li>`;
  const a = urut(tg.filter(x => !x.selesai)), b = urut(tg.filter(x => x.selesai));
  return `${kepalaKecil('Tugas', `${b.length} dari ${tg.length} selesai`)}<div class="isi"><section>${a.length ? `<ul class="daftar">${a.map(baris).join('')}</ul>` : kosong('Semua tugas selesai.')}<form class="cepat" style="grid-template-columns:1fr 48px" data-form="tugas"><input name="nama" id="qt" data-tahan placeholder="Tugas baru" aria-label="Tugas baru" autocomplete="off"><button class="tbl" aria-label="Tambah tugas">${ik('tambah')}</button></form></section>${b.length ? `<section><h2>Selesai</h2><ul class="daftar">${b.map(baris).join('')}</ul></section>` : ''}</div>`;
}
function formTugas(id) {
  const x = S.r[id]; if (!x) return;
  bukaLembar({
    judul: 'Ubah tugas', isi: F.teks('nama', 'Tugas', x.nama) + F.tgl('tgl', 'Target tanggal', x.tgl) + F.area('catatan', 'Catatan', x.catatan),
    kaki: tb('hapus-catatan', 'Hapus', 'bahaya', `data-id="${id}"`),
    simpan(v) { if (!v.nama.trim()) return 'Nama tugas masih kosong.'; tutup(); simpan(ubah(id, { nama: v.nama.trim(), tgl: v.tgl, catatan: v.catatan.trim() }), 'Tugas disimpan'); }
  });
}
const HADIR = { '': 'Belum tahu', ya: 'Hadir', tidak: 'Tidak hadir' };
function vTamu() {
  const semua = daftar(S.r, 'tamu'), tm = semua.filter(x => S.pihak === 'semua' || x.pihak === S.pihak).sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  const org = a => a.reduce((s, x) => s + (n(x.orang) || 1), 0), kira = n(S.r.set.tamu);
  return `${kepalaKecil('Tamu', `${semua.length} undangan, ${ribu(org(semua))} orang`)}<div class="isi">
    <section class="kotak lembut"><p>Hitungan katering memakai <b>${ribu(Hitung.jumlahTamu(S.r))} orang</b>, ${kira ? 'dari angka perkiraan.' : 'dari daftar tamu di bawah.'}</p><button class="teksbtn" data-aksi="kira-tamu">${kira ? 'Ubah perkiraan' : 'Isi angka perkiraan'}</button></section>
    <section><div class="statistik"><div><b>${ribu(org(semua.filter(x => x.hadir === 'ya')))}</b><span class="kecil redup">Orang hadir</span></div><div><b>${ribu(semua.filter(x => x.kirim).length)}</b><span class="kecil redup">Undangan terkirim</span></div><div><b>${ribu(semua.filter(x => !x.kirim).length)}</b><span class="kecil redup">Belum dikirim</span></div></div></section>
    <section><div class="deret">${tb('tamu-form', ik('tambah') + 'Tambah tamu')}${tb('tamu-banyak', 'Tempel banyak nama', 'dua')}</div>
      <div class="geser">${[['semua', 'Semua'], ['w', nama('w')], ['p', nama('p')], ['lain', 'Keluarga/lainnya']].map(([a, b]) => `<button class="chip" data-aksi="pihak" data-p="${a}" aria-pressed="${S.pihak === a}">${esc(b)}</button>`).join('')}</div>
      ${tm.length ? `<ul class="daftar" style="margin-top:8px">${tm.map(x => `<li class="item"><button class="cek" role="checkbox" aria-checked="${!!x.kirim}" aria-label="Undangan ${esc(x.nama)} terkirim" data-aksi="tamu-kirim" data-id="${x.id}"><span>${ik('cek')}</span></button><button class="tekan" data-aksi="tamu-form" data-id="${x.id}"><span class="lebar potong">${esc(x.nama)}<br><span class="kecil redup">${n(x.orang) || 1} orang, tamu ${esc(nama(x.pihak))}</span></span>${x.hadir ? `<span class="label ${x.hadir === 'ya' ? 'h' : 'm'}">${HADIR[x.hadir]}</span>` : ''}</button></li>`).join('')}</ul><p class="kecil redup">Centang berarti undangan sudah dikirim.</p>` : kosong('Belum ada tamu di daftar ini.')}</section></div>`;
}
function formTamu(id) {
  const x = S.r[id] || { nama: '', orang: 2, pihak: S.pihak === 'semua' ? 'w' : S.pihak, hadir: '', kirim: false, catatan: '' };
  bukaLembar({
    judul: id ? 'Ubah tamu' : 'Tamu baru',
    isi: F.teks('nama', 'Nama tamu atau keluarga', x.nama) + F.teks('orang', 'Jumlah orang', x.orang, 'type="number" min="1" max="999" inputmode="numeric"') + F.radio('pihak', 'Tamu dari', x.pihak, [['w', nama('w')], ['p', nama('p')], ['lain', 'Keluarga/lainnya']]) + F.radio('hadir', 'Konfirmasi', x.hadir, Object.entries(HADIR)) + `<label class="centang"><input type="checkbox" name="kirim" ${x.kirim ? 'checked' : ''}><span>Undangan sudah dikirim</span></label>` + F.area('catatan', 'Catatan', x.catatan, 'placeholder="Alamat, nomor HP, atau meja"'),
    kaki: id ? tb('hapus-catatan', 'Hapus', 'bahaya', `data-id="${id}"`) : '',
    simpan(v) { if (!v.nama.trim()) return 'Nama tamu masih kosong.'; tutup(); simpan({ [id || idBaru('g')]: { t: 'tamu', nama: v.nama.trim(), orang: Math.max(1, Math.min(999, Math.round(n(v.orang)) || 1)), pihak: v.pihak, hadir: v.hadir, kirim: !!v.kirim, catatan: v.catatan.trim() } }, 'Tamu disimpan'); }
  });
}
function vCatatan() {
  const c = daftar(S.r, 'catatan').sort((a, b) => (b.sematkan ? 1 : 0) - (a.sematkan ? 1 : 0) || String(b.tgl).localeCompare(String(a.tgl)) || b.id.localeCompare(a.id));
  return `${kepalaKecil('Catatan')}<div class="isi">${tb('catatan-form', ik('tambah') + 'Tulis catatan', 'penuh')}${c.length ? `<ul style="display:grid;gap:12px">${c.map(x => `<li class="kotak ${x.sematkan ? 'kuning' : ''}"><div class="baris" style="align-items:flex-start"><div class="lebar"><h3 class="potong">${esc(x.judul)}</h3><p class="kecil redup">${fmtTgl(x.tgl)}${x.sematkan ? ', disematkan' : ''}</p></div><button class="bulat" style="margin:-8px -8px 0 0" data-aksi="catatan-form" data-id="${x.id}" aria-label="Ubah catatan">${ik('ubah')}</button></div>${x.isi ? `<p class="catatan" style="margin-top:8px">${teksLink(x.isi)}</p>` : ''}</li>`).join('')}</ul>` : kosong('Simpan ide dekor, hasil survei, atau pesan dari orang tua di sini.')}</div>`;
}
function formCatatan(id) {
  const x = S.r[id] || { judul: '', isi: '', sematkan: false };
  bukaLembar({
    judul: id ? 'Ubah catatan' : 'Catatan baru', isi: F.teks('judul', 'Judul', x.judul) + F.area('isi', 'Isi', x.isi, 'rows="8"') + `<label class="centang"><input type="checkbox" name="sematkan" ${x.sematkan ? 'checked' : ''}><span>Sematkan di atas</span></label>`,
    kaki: id ? tb('hapus-catatan', 'Hapus', 'bahaya', `data-id="${id}"`) : '',
    simpan(v) { const j = v.judul.trim() || v.isi.trim().split('\n')[0].slice(0, 60); if (!j) return 'Catatannya masih kosong.'; tutup(); simpan({ [id || idBaru('c')]: { t: 'catatan', judul: j, isi: v.isi.trim(), sematkan: !!v.sematkan, tgl: hariIni() } }, 'Catatan disimpan'); }
  });
}

/* ---------- Pengaturan ---------- */
function vAtur() {
  const s = S.r.set, baris = (a, b) => `<dt>${a}</dt><dd class="potong">${b}</dd>`;
  return `${kepalaKecil('Pengaturan')}<div class="isi">
    <section><div class="kepala-bagian"><h2>Rencana</h2><button class="teksbtn" data-aksi="atur-profil">Ubah</button></div><dl class="rinci">${baris('Mempelai wanita', esc(s.wanita || '–'))}${baris('Mempelai pria', esc(s.pria || '–'))}${baris('Hari H', fmtTgl(s.tgl) || 'Belum diatur')}${baris('Dana harus lengkap', `${n(s.jeda)} hari sebelumnya`)}${baris('Batas dana', n(s.batas) ? rp(s.batas) : 'Tidak dibatasi')}</dl></section>
    <section><h2 style="margin-bottom:8px">Sinkron berdua</h2><p><b>${TEKS_SYNC[Sync.status]}</b></p>${S.pesanSync ? `<p class="kecil awas potong">${esc(S.pesanSync)}</p>` : ''}
      ${Sync.kode ? `<p class="redup" style="margin:6px 0 14px">Siapa pun yang punya link undangan bisa melihat dan mengubah data. Kirim ke pasangan saja.</p><div class="deret">${tb('undang', 'Undang pasangan')}${tb('sync-keluar', 'Putuskan', 'dua')}</div>`
      : Sync.siap() ? `<p class="redup" style="margin:6px 0 14px">Buat ruang bersama, lalu kirim link-nya ke pasangan. Tidak perlu login.</p><div class="deret">${tb('sync-buat', 'Buat ruang bersama')}${tb('sync-gabung', 'Punya link', 'dua')}</div>`
      : `<p class="redup" style="margin-top:6px">Belum aktif. Isi <b>firebase-config.js</b> dulu, langkahnya ada di PANDUAN.md. Sementara itu, pindahkan data lewat file cadangan di bawah.</p>`}</section>
    <section><h2 style="margin-bottom:8px">Data</h2><p class="redup" style="margin-bottom:14px">Unduh cadangan sesekali, terutama sebelum ganti HP atau menghapus data browser.</p><div class="deret">${tb('ekspor', 'Unduh cadangan')}${tb('impor', 'Pulihkan cadangan', 'dua')}${tb('csv', 'Unduh untuk Excel', 'dua')}${tb('bagikan', 'Bagikan ringkasan', 'dua')}</div><input type="file" id="berkas" accept=".json,application/json" hidden></section>
    <section>${tb('reset', 'Hapus semua data di HP ini', 'bahaya penuh')}</section></div>`;
}
function isianProfil(s) {
  return `<div class="dua-kolom">${F.teks('wanita', 'Mempelai wanita', s.wanita, 'maxlength="40" placeholder="Nama panggilan"')}${F.teks('pria', 'Mempelai pria', s.pria, 'maxlength="40" placeholder="Nama panggilan"')}</div>` + F.tgl('tgl', 'Tanggal hari H', s.tgl) + F.uang('batas', 'Batas dana (boleh dikosongkan)', s.batas);
}
function formProfil() {
  const s = S.r.set;
  bukaLembar({
    judul: 'Rencana pernikahan',
    isi: isianProfil(s) + F.teks('jeda', 'Dana harus lengkap berapa hari sebelum hari H?', n(s.jeda), 'type="number" min="0" max="365" inputmode="numeric"'),
    simpan(v) {
      const jeda = n(v.jeda);
      if (jeda < 0 || jeda > 365) return 'Jumlah hari harus antara 0 dan 365.';
      tutup(); simpan(ubah('set', { wanita: v.wanita.trim(), pria: v.pria.trim(), tgl: v.tgl, batas: angka(v.batas), jeda: Math.round(jeda) }), 'Rencana disimpan');
    }
  });
}
function unduh(namaBerkas, isi, tipe) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: tipe })); a.download = namaBerkas; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
function csv() {
  const { h } = rangkum(), q = v => { let s = String(v ?? ''); if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const b = [['Kelompok', 'Kategori', 'Item', 'Jumlah', 'Satuan', 'Budget', 'Realisasi', 'Selisih', 'Dibayar', 'Sisa', 'Status', 'Vendor', 'Jatuh tempo', 'Link', 'Catatan']];
  daftar(S.r, 'kat').forEach(k => daftar(S.r, 'item').filter(i => i.kat === k.id).forEach(i => { const x = h.item[i.id]; b.push([k.grup, k.nama, i.nama, i.qty == null ? '' : String(i.qty).replace('.', ','), i.satuan, x.plan, x.real, x.selisih, x.paid, x.sisa, x.paket ? 'Termasuk paket' : i.selesai ? 'Beres' : 'Belum', i.vendor, i.tempo, i.links.join(' '), i.catatan]); }));
  const T = h.total; b.push(['TOTAL', '', '', '', '', T.plan, T.real, T.selisih, T.paid, T.sisa, '', '', '', '', '']);
  unduh(`budget-nikah-${hariIni()}.csv`, '\ufeff' + b.map(r => r.map(q).join(';')).join('\r\n'), 'text/csv');
}
function teksRingkasan() {
  const { h, p } = rangkum(), T = h.total;
  return [`*Budget nikah ${[S.r.set.wanita, S.r.set.pria].filter(Boolean).join(' & ')}*`, S.r.set.tgl ? `Hari H: ${fmtTgl(S.r.set.tgl)}` : '', '',
    ...Object.entries(h.grup).filter(([, x]) => x.plan).map(([g, x]) => `${g}: ${rp(x.plan)}`), '', `Total budget: ${rp(T.plan)}`, `Realisasi belanja: ${rp(T.real)}`, `Sudah dibayar: ${rp(T.paid)}`, `Belum dibayar: ${rp(T.sisa)}`, `Tabungan terkumpul: ${rp(p.tersedia)}`, p.perBulan && p.kurang ? `Target nabung: ${rp(p.perBulan)} per bulan` : '']
    .filter((x, i, a) => x || (i && a[i - 1])).join('\n').trim();
}
async function bagikan(text, pesan) {
  if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast(pesan); }
  catch { bukaLembar({ judul: 'Salin teks ini', isi: `<textarea rows="10" readonly aria-label="Teks">${esc(text)}</textarea>` }); }
}
function gantiSemua(r, pesan) {
  try { localStorage.setItem('nikah.cadangan', JSON.stringify(S.r)); } catch { /* penuh */ }
  S.r = r; tulis(); render(); toast(pesan);
}
const linkUndangan = () => location.href.split('#')[0] + '#gabung=' + Sync.kode;
const kodeDari = s => (/(?:gabung=)?([a-z0-9]{26})\s*$/.exec(String(s).trim()) || [])[1] || '';
const galatSync = e => /permission|PERMISSION/.test(e.message + e.code) ? 'Ditolak Firebase. Pastikan isi firestore.rules sudah dipasang.' : e.message;

/* ---------- Mulai & gabung ---------- */
function vMulai() {
  return `<div class="mulai"><header class="kepala"><h1 style="font-size:2.250rem;margin-top:12px">Budget Nikah</h1><p class="sub">Catat biaya, bandingkan vendor, dan nabung berdua sampai hari H.</p>${adegan(.55)}</header>
    <form class="isi" data-form="mulai" style="gap:18px">${isianProfil({ wanita: '', pria: '', tgl: '', batas: 0 })}<p class="kecil redup">Rincian budget kalian sudah terisi. Tanggal dan nama bisa diubah kapan saja.</p><button class="tbl penuh">Mulai</button>
    ${tb('impor', 'Pulihkan dari file cadangan', 'dua penuh')}${Sync.siap() ? tb('sync-gabung', 'Punya link dari pasangan', 'dua penuh') : ''}<input type="file" id="berkas" accept=".json,application/json" hidden></form></div>`;
}
function tawarkanGabung(kode) {
  if (Sync.kode === kode) return toast('HP ini sudah tersambung ke ruang itu.');
  if (!Sync.siap()) return bukaLembar({ judul: 'Belum bisa bergabung', isi: '<p>Sinkronisasi di aplikasi ini belum aktif. Isi firebase-config.js sesuai PANDUAN.md.</p>' });
  bukaLembar({
    judul: 'Gabung ruang bersama?', isi: `<p>HP ini akan memakai data bersama dari pasangan.${S.r ? ' Data yang sekarang ada di HP ini akan diganti.' : ''}</p>`,
    kaki: tb('sync-ya', 'Gabung', '', `data-kode="${kode}"`)
  });
}

/* ---------- Render ---------- */
const HALAMAN = { beranda: vBeranda, budget: vBudget, banding: vBanding, realisasi: vReal, nabung: vNabung, lain: vLain, tugas: vTugas, tamu: vTamu, catatan: vCatatan, atur: vAtur };
const NAV = [['beranda', 'rumah', 'Beranda'], ['budget', 'budget', 'Budget'], ['banding', 'banding', 'Banding'], ['realisasi', 'belanja', 'Realisasi'], ['nabung', 'nabung', 'Nabung'], ['lain', 'lain', 'Lainnya']];
let halamanLalu = '';
const halaman = () => { const h = location.hash.replace('#/', ''); return Object.hasOwn(HALAMAN, h) ? h : 'beranda'; };
function render() {
  if (!S.r) { layar.innerHTML = vMulai(); $('#nav').innerHTML = ''; return; }
  const hl = halaman(), a = document.activeElement, fokus = layar.contains(a) && a.id ? a.id : '', sel = fokus && 'selectionStart' in a && /text|search/.test(a.type) ? [a.selectionStart, a.selectionEnd] : null;
  const tahan = hl === halamanLalu ? [...layar.querySelectorAll('[data-tahan]')].filter(e => e.value).map(e => [e.id, e.value]) : [], gx = $('#geser')?.scrollLeft || 0;
  layar.innerHTML = HALAMAN[hl]();
  const induk = ['tugas', 'tamu', 'catatan', 'atur'].includes(hl) ? 'lain' : hl;
  $('#nav').innerHTML = NAV.map(([h, i, t]) => `<a href="#/${h}" ${h === induk ? 'aria-current="page"' : ''}>${ik(i)}<span>${t}</span></a>`).join('');
  tahan.forEach(([id, v]) => { const e = document.getElementById(id); if (e) e.value = v; });
  if ($('#geser')) $('#geser').scrollLeft = gx;
  if (hl !== halamanLalu) { if (halamanLalu) { scrollTo(0, 0); layar.focus({ preventScroll: true }); } halamanLalu = hl; }
  else if (fokus) { const e = document.getElementById(fokus); if (e) { e.focus({ preventScroll: true }); if (sel) try { e.setSelectionRange(...sel); } catch { /* bukan teks */ } } }
  if (S.detail) S.detail.ulang();
}

/* ---------- Aksi ---------- */
const hapus = (id, pesan) => { tutup(); simpan({ [id]: null }, pesan, true); };
const A = {
  tutup, 'tutup-ke': tutup,
  lompat(d, el) { el.classList.remove('lompat'); void el.getBoundingClientRect(); el.classList.add('lompat'); },
  ke: d => { location.hash = '#/' + d.ke; },
  lihat: d => { S[d.kunci] = d.saring; S[d.kunci.replace('saring', 'cari')] = ''; location.hash = '#/' + d.ke; },
  'lihat-kat': d => keKategori('budget', d.id),
  'ke-banding': d => { tutup(); keKategori('banding', S.r[d.id].kat, 'slot-' + d.id); },
  'ke-real': d => detailReal(d.id),
  saring: d => { S[d.kunci] = d.saring; if (d.saring === 'semua') S[d.kunci.replace('saring', 'cari')] = ''; render(); },
  lipat: d => { S.buka.has(d.k) ? S.buka.delete(d.k) : S.buka.add(d.k); render(); },
  cek(d) {
    const i = S.r[d.id], x = rangkum().h.item[d.id];
    if (i.selesai) {
      const auto = i.bayar.length === 1 && i.bayar[0].auto;
      return simpan(ubah(d.id, auto ? { selesai: false, real: null, bayar: [] } : { selesai: false }), auto ? 'Pembelian dibatalkan' : 'Ditandai belum beres', true);
    }
    if (x.sisa > 0 && !x.paket) return formBeli(d.id);
    simpan(ubah(d.id, { selesai: true }), 'Beres!', true);
  },
  item: d => detailItem(d.id), real: d => detailReal(d.id), 'real-form': d => formReal(d.id),
  'item-form': d => formItem({ id: d.id, kat: d.kat }),
  'item-hapus': d => {
    const p = { [d.id]: null };
    hapusCakup(p, [d.id]); const j = S.r[d.id].opsi.length - 1; tutup(); simpan(p, j > 0 ? `Item dan ${j} pembandingnya dihapus` : 'Item dihapus', true);
  },
  'catat-item': d => formCatatItem(d.id), 'beli-form': d => formBeli(d.id), 'bayar-form': d => formBayar(d.id),
  'bayar-hapus': d => { const i = S.r[d.id]; simpan(ubah(d.id, { bayar: i.bayar.filter(b => b.id !== d.b), selesai: false }), 'Pembayaran dihapus', true); },
  'kat-form': d => formKat(d.id, d.grup), 'grup-form': d => formGrup(d.nama),
  'grup-hapus': d => {
    const g = daftarGrup().find(x => x.nama === d.nama);
    if (g.kat.length) return toast(`Pindahkan atau hapus ${g.kat.length} kategorinya dulu.`);
    tutup(); simpan({ [g.id]: null }, 'Kelompok dihapus', true);
  },
  'kat-hapus': d => {
    const it = daftar(S.r, 'item').filter(i => i.kat === d.id), p = { [d.id]: null };
    it.forEach(i => { p[i.id] = null; }); hapusCakup(p, it.map(i => i.id)); tutup(); simpan(p, `Kategori dan ${it.length} item dihapus`, true);
  },
  'pasang-link': d => {
    const k = S.r[d.id], l = k.links[d.i], it = daftar(S.r, 'item').filter(i => i.kat === d.id);
    if (!it.length) return toast('Kategori ini belum punya item.');
    bukaLembar({
      judul: 'Pasang link ke item', isi: `<ul>${linkRow(l)}</ul>` + F.pilih('id', 'Item', it[0].id, it.map(i => [i.id, i.nama])),
      simpan(v) { const i = S.r[v.id]; tutup(); simpan({ ...ubah(d.id, { links: S.r[d.id].links.filter(z => z !== l) }), ...ubah(v.id, { links: [...new Set([...i.links, l])] }) }, `Link dipasang ke ${i.nama}`, true); }
    });
  },
  'banding-form': d => formItem({ banding: true, lawan: d.id, kat: d.kat }), 'opsi-form': d => formItem({ id: d.id, oid: S.r[d.id].opsi.length ? d.o : undefined }),
  'opsi-hapus': d => { const opsi = kandidat(S.r[d.id]).filter(o => o.id !== d.o), satu = opsi.length < 2; tutup(); simpan(ubah(d.id, satu ? { opsi: [], pilih: '' } : { opsi }), 'Pembanding dihapus', true); },
  'nabung-form': d => formNabung(d.id),
  'hapus-catatan': d => hapus(d.id, 'Dihapus'),
  'tugas-form': d => formTugas(d.id), 'tugas-cek': d => simpan(ubah(d.id, { selesai: !S.r[d.id].selesai })),
  'tamu-form': d => formTamu(d.id), 'tamu-kirim': d => simpan(ubah(d.id, { kirim: !S.r[d.id].kirim })), pihak: d => { S.pihak = d.p; render(); },
  'tamu-banyak': () => bukaLembar({
    judul: 'Tempel banyak nama', isi: F.area('isi', 'Satu nama per baris', '', 'rows="8" placeholder="Bu Ani&#10;Keluarga Pak Dedi, 4"') + '<p class="kecil redup">Tambahkan koma dan angka untuk jumlah orang. Tanpa angka dihitung 1 orang.</p>' + F.radio('pihak', 'Tamu dari', 'w', [['w', nama('w')], ['p', nama('p')], ['lain', 'Keluarga/lainnya']]),
    simpan(v) {
      const p = {}; v.isi.split('\n').map(s => s.trim()).filter(Boolean).forEach(s => { const m = /^(.*?)\s*[,;\t]\s*(\d{1,3})$/.exec(s); p[idBaru('g')] = { t: 'tamu', nama: m ? m[1] : s, orang: m ? Math.max(1, +m[2]) : 1, pihak: v.pihak, hadir: '', kirim: false, catatan: '' }; });
      const j = Object.keys(p).length; if (!j) return 'Isi minimal satu nama.'; tutup(); simpan(p, `${j} tamu ditambahkan`, true);
    }
  }),
  'kira-tamu': () => bukaLembar({ judul: 'Perkiraan jumlah tamu', isi: F.teks('tamu', 'Jumlah orang', n(S.r.set.tamu) || '', 'type="number" min="0" max="100000" inputmode="numeric"') + '<p class="kecil redup">Dipakai untuk item yang dihitung per tamu, seperti katering. Kosongkan untuk memakai daftar tamu.</p>', simpan(v) { tutup(); simpan(ubah('set', { tamu: Math.max(0, Math.round(n(v.tamu))) }), 'Perkiraan disimpan'); } }),
  'catatan-form': d => formCatatan(d.id), 'atur-profil': formProfil,
  ekspor: () => { unduh(`cadangan-budget-nikah-${hariIni()}.json`, JSON.stringify({ aplikasi: 'budget-nikah', versi: 1, data: S.r }, null, 1), 'application/json'); toast('Cadangan diunduh'); },
  impor: () => $('#berkas').click(), csv,
  bagikan: () => bagikan(teksRingkasan(), 'Ringkasan disalin, tinggal tempel di WhatsApp'),
  undang: () => bagikan(`Yuk isi budget nikah kita bareng: ${linkUndangan()}`, 'Link undangan disalin'),
  async 'sync-buat'(d, el) {
    el.disabled = true; el.textContent = 'Membuat ruang…';
    try { await Sync.buat(S.r); S.pesanSync = ''; toast('Ruang siap. Sekarang undang pasangan.'); } catch (e) { S.pesanSync = galatSync(e); }
    render();
  },
  'sync-gabung': () => bukaLembar({ judul: 'Gabung ruang bersama', isi: F.teks('link', 'Tempel link dari pasangan', '', 'autocapitalize="off"'), simpan(v) { const k = kodeDari(v.link); if (!k) return 'Link tidak dikenali. Tempel link lengkapnya.'; tawarkanGabung(k); } }),
  async 'sync-ya'(d, el) {
    el.disabled = true; el.textContent = 'Menyambungkan…';
    try { const r = bersihkan(await Sync.gabung(d.kode)); if (!r) throw new Error('Data di ruang ini tidak bisa dibaca.'); tutup(); gantiSemua(r, 'Sudah tersambung dengan pasangan'); }
    catch (e) { el.disabled = false; el.textContent = 'Coba lagi'; $('.galat', lembar)?.remove(); $('.lembar-isi', lembar)?.insertAdjacentHTML('beforeend', `<p class="galat" role="alert">${esc(galatSync(e))}</p>`); }
  },
  'sync-keluar': () => bukaLembar({ judul: 'Putuskan sinkronisasi?', isi: '<p>Data tetap ada di HP ini, tapi perubahan tidak lagi dikirim ke pasangan. Simpan link undangan dulu kalau ingin tersambung lagi.</p>', kaki: tb('undang', 'Salin link', 'dua') + tb('sync-putus', 'Putuskan', 'bahaya') }),
  'sync-putus': () => { tutup(); Sync.keluar(); S.pesanSync = ''; render(); },
  reset: () => bukaLembar({ judul: 'Hapus semua data?', isi: `<p>Semua budget, tabungan, tamu, dan catatan di HP ini akan dihapus dan tidak bisa dikembalikan.${Sync.kode ? ' Data di ruang bersama tetap ada.' : ''}</p>`, kaki: tb('ekspor', 'Unduh cadangan', 'dua') + tb('reset-ya', 'Hapus semua', 'bahaya') }),
  'reset-ya': () => { tutup(); Sync.keluar(); localStorage.removeItem(K); localStorage.removeItem('nikah.cadangan'); S.r = null; S.buka.clear(); history.replaceState(null, '', location.pathname); halamanLalu = ''; render(); scrollTo(0, 0); }
};
// Buang item yang dihapus dari daftar isi paket.
function hapusCakup(p, ids) {
  const sisa = a => (a || []).filter(c => !ids.includes(c)), kena = o => (o.cakup || []).some(c => ids.includes(c));
  daftar(S.r, 'item').forEach(i => { if (p[i.id] !== null && (kena(i) || i.opsi.some(kena))) Object.assign(p, ubah(i.id, { cakup: sisa(i.cakup), opsi: i.opsi.map(o => ({ ...o, cakup: sisa(o.cakup) })) })); });
}
function keKategori(hal, kat, el) {
  const a = hal === 'budget' ? 'Budget' : 'Banding';
  S['saring' + a] = 'semua'; S['cari' + a] = ''; S.buka.add(hal + ':' + kat);
  if (halaman() === hal) render(); else location.hash = '#/' + hal;
  setTimeout(() => document.getElementById(el || 'kat-' + kat)?.scrollIntoView({ block: el ? 'start' : 'center' }), 80);
}

document.addEventListener('click', e => { const el = e.target.closest('[data-aksi]'); if (el && Object.hasOwn(A, el.dataset.aksi)) A[el.dataset.aksi](el.dataset, el); });
document.addEventListener('submit', e => {
  const f = e.target, j = f.dataset.form; if (!j) return;
  e.preventDefault();
  const v = Object.fromEntries(new FormData(f));
  if (j === 'mulai') { S.r = buatDataAwal({ wanita: v.wanita.trim(), pria: v.pria.trim(), tgl: v.tgl, batas: angka(v.batas) }); tulis(); render(); scrollTo(0, 0); return; }
  if (!v.nama.trim()) return f.elements.nama.focus();
  const fokus = f.elements.nama.id; f.reset();
  if (j === 'tugas') simpan({ [idBaru('t')]: { t: 'tugas', nama: v.nama.trim(), tgl: '', catatan: '', selesai: false, u: urutBaru('tugas') } });
  document.getElementById(fokus)?.focus();
});
document.addEventListener('input', e => {
  const t = e.target;
  if ('uang' in t.dataset) {
    const kanan = t.value.slice(t.selectionStart).replace(/\D/g, '').length, a = t.value.replace(/\D/g, '');
    t.value = a ? ribu(angka(a)) : '';
    let pos = t.value.length; for (let s = 0; pos > 0 && s < kanan; pos--) if (/\d/.test(t.value[pos - 1])) s++;
    t.setSelectionRange(pos, pos);
  }
  if (t.dataset.cari) { S[t.dataset.cari] = t.value; render(); }
  if (t.name === 'nama' && lembar.contains(t)) tebakLawan();
  if (t.dataset.ketik === 'kalk') { S.kalkulator = angka(t.value); $('#kalk-hasil').innerHTML = teksKalkulator(rangkum().p); }
  if (lembar.contains(t)) hitungForm();
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.ubah === 'pilih') pilihKandidat(t.dataset.id, t.value);
  if (t.id === 'f-lawan') t.dataset.diatur = '';
  if (t.id === 'berkas' && t.files[0]) {
    let r = null; try { r = bersihkan(JSON.parse(await t.files[0].text()).data); } catch { /* bukan JSON */ }
    t.value = '';
    if (!r) return toast('File ini bukan cadangan Budget Nikah.');
    const pasang = () => { try { Sync.gantiSemua(r); } catch (x) { return toast(x.message); } gantiSemua(r, 'Cadangan dipulihkan'); };
    if (!S.r) return pasang();
    bukaLembar({ judul: 'Pulihkan cadangan?', isi: `<p>Data sekarang akan diganti dengan isi file${Sync.kode ? ', termasuk di HP pasangan' : ''}.</p>`, kaki: tb('impor-ya', 'Ganti data') });
    A['impor-ya'] = () => { tutup(); pasang(); };
  }
});
addEventListener('hashchange', () => { if (!cekUndangan()) render(); });
function cekUndangan() {
  if (!location.hash.startsWith('#gabung=')) return false;
  const k = kodeDari(location.hash); history.replaceState(null, '', location.pathname + '#/beranda'); render();
  k ? tawarkanGabung(k) : toast('Link undangan tidak lengkap.');
  return true;
}
// Tab lain di perangkat yang sama
addEventListener('storage', e => { if (e.key === K && e.newValue && !Sync.kode) { const r = muat(); if (r) { S.r = r; render(); } } });
// Hitung mundur ikut berganti kalau aplikasi dibiarkan terbuka
let hariTampil = hariIni();
document.addEventListener('visibilitychange', () => { if (!document.hidden && hariTampil !== hariIni()) { hariTampil = hariIni(); render(); } });

Sync.pasang({
  data(d) { const r = bersihkan(d); if (!r || JSON.stringify(Object.entries(r).sort()) === JSON.stringify(Object.entries(S.r || {}).sort())) return; S.r = r; tulis(); render(); },
  status(s, pesan) { S.pesanSync = s === 'gagal' || (s === 'offline' && pesan) ? galatSync({ message: pesan || '' }) : ''; if (S.r && ['atur', 'lain'].includes(halaman())) render(); }
});

S.r = muat();
if (!cekUndangan()) render();
if (S.r) Sync.mulai();
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist && S.r) navigator.storage.persist().catch(() => {});
})();
