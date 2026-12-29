/* Semua rumus ada di sini, terpisah dari tampilan. */
(function (g) {
  const n = v => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
  const daftar = (r, t) => Object.entries(r).filter(([, x]) => x && x.t === t)
    .map(([id, x]) => ({ ...x, id })).sort((a, b) => n(a.u) - n(b.u));

  function tgl(s) {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || '');
    return m ? new Date(+m[1], m[2] - 1, +m[3]) : null;
  }
  const kunci = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const selisihHari = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);

  // Perkiraan di pengaturan dipakai lebih dulu; kalau kosong, pakai daftar tamu.
  function jumlahTamu(r) {
    const kira = n(r.set && r.set.tamu);
    const isi = daftar(r, 'tamu').filter(t => t.hadir !== 'tidak').reduce((s, t) => s + (n(t.orang) || 1), 0);
    return kira > 0 ? kira : isi;
  }

  const pengali = (item, tamu) => item.mode === 'tamu' ? tamu : item.mode === 'satuan' ? (n(item.qty) || 1) : 1;

  /* Satu item di budget bisa punya beberapa kandidat (opsi). Data kandidat yang dipakai selalu
     ada di item itu sendiri, jadi budget cukup membaca itemnya. */
  const ISI = { nama: '', vendor: '', mode: 'total', budget: 0, qty: null, satuan: '', links: [], catatan: '', nilai: 0, cakup: [] };
  const ambil = o => Object.fromEntries(Object.keys(ISI).map(k => [k, o[k] ?? ISI[k]]));
  const kandidat = i => (i.opsi || []).length ? i.opsi.map(o => ({ id: o.id, ...ambil(o.id === i.pilih ? i : o) })) : [{ id: 'awal', ...ambil(i) }];

  // Data versi pertama: opsi hanya berisi nama toko, harga, dan satu link.
  function pindahkan(i) {
    if (!(i.opsi || []).some(o => 'harga' in o)) return i;
    const awal = { id: 'awal', ...ambil(i) };
    const opsi = i.opsi.map(o => ({ id: o.id, ...ambil(i), vendor: o.nama || '', budget: n(o.harga), links: o.link ? [o.link] : [], catatan: o.catatan || '', nilai: n(o.nilai), cakup: o.cakup || [] }));
    const dipilih = opsi.find(o => o.id === i.pilih);
    const buangAwal = dipilih && !n(awal.budget);
    if (buangAwal) { // catatan dan link item lama ikut ke pilihan yang dipakai
      dipilih.catatan = [awal.catatan, dipilih.catatan].filter(Boolean).join('\n');
      dipilih.links = [...new Set([...awal.links, ...dipilih.links])];
    }
    const semua = buangAwal ? opsi : [awal, ...opsi], pakai = dipilih || awal;
    return { ...i, ...ambil(pakai), opsi: semua.length > 1 ? semua : [], pilih: semua.length > 1 ? pakai.id : '' };
  }

  // ganti: {idItem: kandidat} untuk melihat efek sebuah pilihan tanpa menyimpannya
  function hitung(r, ganti = {}) {
    const items = daftar(r, 'item').map(i => ganti[i.id] ? { ...i, ...ambil(ganti[i.id]) } : i), tamu = jumlahTamu(r);

    // Item yang sudah termasuk paket tidak dihitung dua kali. Paket terbesar diproses dulu.
    const termasuk = {}, paket = new Set(), isiPaket = i => (i.cakup || []).filter(c => c !== i.id && r[c]);
    items.filter(i => isiPaket(i).length).sort((a, b) => isiPaket(b).length - isiPaket(a).length).forEach(i => {
      if (termasuk[i.id]) return;
      paket.add(i.id);
      isiPaket(i).forEach(c => { if (!paket.has(c) && !termasuk[c]) termasuk[c] = i.id; });
    });

    const kosong = () => ({ plan: 0, real: 0, paid: 0, proj: 0, sisa: 0, selisih: 0, jml: 0, beres: 0 });
    const out = { tamu, item: {}, kat: {}, grup: {}, total: kosong() };
    items.forEach(i => {
      const kali = pengali(i, tamu), plan = termasuk[i.id] ? 0 : Math.round(kali * n(i.budget));
      const paid = (i.bayar || []).reduce((s, b) => s + n(b.jml), 0);
      const ada = i.real !== null && i.real !== undefined && i.real !== '';
      const real = ada ? n(i.real) : paid, proj = Math.max(ada ? n(i.real) : plan, paid);
      const x = { plan, real, paid, proj, sisa: proj - paid, selisih: ada ? plan - n(i.real) : 0, ada, kali, paket: termasuk[i.id] || null };
      out.item[i.id] = x;
      const kat = r[i.kat], grup = (kat && kat.grup) || 'Lainnya';
      [out.kat[i.kat] ||= kosong(), out.grup[grup] ||= kosong(), out.total].forEach(z => {
        ['plan', 'real', 'paid', 'proj', 'sisa', 'selisih'].forEach(k => { z[k] += x[k]; });
        z.jml++; if (i.selesai) z.beres++;
      });
    });
    return out;
  }

  function tabungan(r) {
    const per = { w: 0, p: 0, lain: 0 };
    daftar(r, 'nabung').forEach(x => { per[x.siapa in per ? x.siapa : 'lain'] += n(x.jml) * (x.arah === 'tarik' ? -1 : 1); });
    return { per, total: per.w + per.p + per.lain };
  }

  const naik = x => Math.ceil(x / 1000) * 1000;

  // Uang yang tersedia = yang terbesar antara tabungan tercatat dan yang sudah dibayar.
  function rencanaNabung(target, terkumpul, dibayar, set, hariIni = new Date()) {
    const tersedia = Math.max(terkumpul, dibayar), kurang = Math.max(0, target - tersedia);
    const h = tgl(set && set.tgl), jeda = Math.max(0, n(set && set.jeda));
    const hasil = { target, tersedia, kurang, persen: target > 0 ? Math.min(1, Math.max(0, tersedia / target)) : 0, hari: null, batas: null };
    if (!h) return hasil;
    hasil.batas = new Date(h.getFullYear(), h.getMonth(), h.getDate() - jeda);
    hasil.hari = selisihHari(hariIni, hasil.batas);
    if (hasil.hari > 0) {
      hasil.perHari = naik(kurang / hasil.hari);
      hasil.perMinggu = naik(kurang / Math.max(1, hasil.hari / 7));
      hasil.perBulan = naik(kurang / Math.max(1, hasil.hari / 30.4375));
    }
    return hasil;
  }

  // Target bulan berjalan dihitung dari posisi di awal bulan, jadi tidak bergeser tiap kali menabung.
  function progresBulan(r, target, dibayar, set, kini = new Date()) {
    const awal = new Date(kini.getFullYear(), kini.getMonth(), 1), bln = kunci(awal).slice(0, 7);
    const masuk = daftar(r, 'nabung').filter(x => String(x.tgl).startsWith(bln)).reduce((s, x) => s + n(x.jml) * (x.arah === 'tarik' ? -1 : 1), 0);
    const p = rencanaNabung(target, tabungan(r).total - masuk, dibayar, set, awal);
    return { masuk, target: Math.min(p.perBulan || 0, naik(p.kurang)) };
  }

  g.Hitung = { ambil, kandidat, pindahkan, progresBulan, n, daftar, tgl, kunci, selisihHari, jumlahTamu, pengali, hitung, tabungan, rencanaNabung };
})(globalThis);
