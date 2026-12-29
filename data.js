/* Data awal dari PDF budget. Nama mempelai sengaja tidak ditulis di sini
   karena isi repositori GitHub bisa dibaca orang; nama diisi di aplikasi. */
(function (g) {
  const tk = kode => kode.split(' ').filter(Boolean).map(k => 'https://vt.tokopedia.com/t/' + k + '/');
  const M = 'Mahar & Seserahan', D = 'Persyaratan Nikah', W = 'Wedding Planner';

  // [id, kelompok, ikon, nama, link[], item[[nama, qty, satuan, budget total, tambahan]]]
  const KAT = [
    ['mahar', M, '💍', 'Mahar', [], [
      ['Uang tunai', null, '', 2212200],
      ['Perhiasan (gelang/kalung)', 6, 'gr', 7757800, { catatan: 'Di PDF tertulis "sesuai harga emas". Angka ini adalah sisa dari total mahar ±Rp10.000.000. Ganti dengan harga emas terbaru.' }],
      ['Kotak cincin', 1, '', 30000]]],
    ['cincin', M, '💎', 'Cincin Nikah', [], [
      ['Paladium/perak', 1, '', 1000000],
      ['Emas', 1.5, 'gr', 4000000]]],
    ['solat', M, '🕌', 'Alat Sholat', tk('ZS9aDppPXggCh-vNWsB ZS9aDtkn27Gyx-4jdS9 ZS9aDWRPkVc3r-2L9kx ZS9aDWbBMVbGh-xpwNW'), [
      ['Mukena', 1, '', 200000],
      ['Sejadah couple', 2, '', 300000],
      ['Al-Qur’an', 2, '', 130000],
      ['Tasbih', 2, '', 20000]]],
    ['pakaian', M, '👗', 'Pakaian & Underwear', tk('ZS9aDTyEBxtB8-s85GI ZS9aDTQYkmVeQ-ryHJY ZS9aDKggS1nyK-QDEzn ZS9aDodMs8UT5-dkKFt ZS9aUJtmm1AMh-FByy6 ZS9aUeSBAWfha-8OnXf ZS9m1gdTWuvB6-AZsFG'), [
      ['Piama couple', 2, '', 300000],
      ['Gaun/dress', 1, '', 350000],
      ['Hijab', 2, '', 150000],
      ['Baju dinas', 2, '', 200000],
      ['Bra', 2, '', 70000],
      ['CD', 2, '', 30000],
      ['Handuk couple', 2, '', 200000]]],
    ['aksesoris', M, '👜', 'Aksesoris', tk('ZS9m1nuJAg4qF-Q40nU'), [
      ['Tas', 1, '', 250000],
      ['Sepatu', 1, '', 300000],
      ['Sandal', 1, '', 150000],
      ['Jam tangan', 1, '', 200000],
      ['Dompet', 1, '', 100000]]],
    ['skincare', M, '🧴', 'Skincare', tk('ZS9m1WQTXvM1D-OqyWK ZS9m17d1WjenD-qPHsZ ZS9m17Q2nCdbU-B5im1 ZS9m17TsCuDkC-Jo2LP ZS9m1v7jV4Vo9-kwJ98 ZS9m1cxmWfPJD-Rx77v ZS9m1T6LvMBbk-UvwAT'), [
      ['Moisturizer', 1, '', 200000],
      ['Sunscreen', 1, '', 200000],
      ['Micellar water', 1, '', 50000],
      ['Facial wash', 1, '', 100000],
      ['Lip serum', 1, '', 100000],
      ['Toner', 1, '', 150000]]],
    ['makeup', M, '💄', 'Make Up', tk('ZS9m1TxU4CSfF-0IgZQ ZS9m1wgqLo1DX-wYMsV ZS9m1wYBNAPgx-eE1V0 ZS9m1KY6r19o7-N7Ry7 ZS9m1KeVrF3Ms-zKjFY ZS9m1KWhbp3dx-LtWt6 ZS9m1oMsRwtaH-Y866B ZS9mJJWqaWxGw-KqWnM ZS9mJeYsGM618-GFtRK ZS9mJeVspkVLB-EpIKJ'), [
      ['Foundation', 1, '', 80000],
      ['Bedak', 1, '', 100000],
      ['Lip cream', 3, '', 75000],
      ['Eye shadow', 2, '', 100000],
      ['Blush on', 2, '', 70000],
      ['Maskara', 1, '', 85000],
      ['Eyeliner', 1, '', 50000],
      ['Eyebrow', 1, '', 60000],
      ['Concealer', 1, '', 100000]]],
    ['badan', M, '🛁', 'Hair Care & Body Care', tk('ZS9mJLbWAnRMm-TblDS ZS9mJLSuXBPuf-lS5qN ZS9mJ84kGuE8n-54o77 ZS9mJ8moDKFuc-2MiHB ZS9mJ86edwUek-GzGxl ZS9mJARcWreLk-nNZlg ZS9mJSVbmJbcQ-VkxV1 ZS9mJBaA95HRn-yapv6 ZS9mJkb1VUpdX-FIK59 ZS9mJkaBvReAC-OLXGL ZS9mJk8Jc5QvR-Hzp9m ZS9mJhveck6gs-EOUE8'), [
      ['Sampo', 1, '', 50000],
      ['Conditioner', 1, '', 25000],
      ['Hair serum', 1, '', 30000],
      ['Pasta gigi', 1, '', 25000],
      ['Sikat gigi', 2, '', 30000],
      ['Body wash', 1, '', 50000],
      ['Body scrub', 1, '', 55000],
      ['Hand body', 1, '', 55000],
      ['Body serum', 1, '', 35000],
      ['Deodorant', 1, '', 30000],
      ['Parfum', 1, '', 120000]]],

    ['dokw', D, '👰', 'Dokumen Mempelai Wanita', ['https://kua-bali.id/syarat-layanan/kua_tabanan/kua_tabanan_peryaratan_nikah'], dokumen(true), true],
    ['dokp', D, '🤵', 'Dokumen Mempelai Pria', ['https://kua-bali.id/syarat-layanan/kua_tabanan/kua_tabanan_peryaratan_nikah'], dokumen(false), true],

    ['tempat', W, '🏛️', 'Tempat & Dekorasi', [], [['Venue'], ['Dekor'], ['Tenda'], ['Wedding Organizer']]],
    ['rias', W, '🌸', 'Rias & Busana', [], [['Rias pengantin/MUA'], ['Set baju pengantin'], ['Set baju orang tua'], ['Set baju pagar ayu'], ['Set baju pagar bagus'], ['Nail art'], ['Hena']]],
    ['acara', W, '📸', 'Dokumentasi & Acara', [], [['Fotografer'], ['Videografer'], ['WCC'], ['Entertainment/musik'], ['MC'], ['Sambutan'], ['Tilawah'], ['Hiburan']]],
    ['makan', W, '🍽️', 'Konsumsi', [], [['Catering', null, '', 0, { mode: 'tamu' }], ['Snack', null, '', 0, { mode: 'tamu' }]]],
    ['undangan', W, '💌', 'Undangan & Souvenir', [], [['Buku tamu'], ['Undangan digital'], ['Undangan cetak'], ['Souvenir']]],
    ['lain', W, '🚗', 'Transportasi & Dana Darurat', [], [['Transportasi'], ['Dana darurat']]]
  ];

  function dokumen(wanita) {
    return [
      ['Pas foto latar biru 2 x 3', 4, 'lembar'], ['Pas foto latar biru 4 x 6', 2, 'lembar'],
      ['Surat pengantar RT/RW/Kepala Desa (N1)'], ['Fotokopi KTP'], ['Fotokopi KK'], ['Fotokopi akta kelahiran'],
      ['Fotokopi ijazah terakhir'], ['Fotokopi surat nikah orang tua'], ['Fotokopi KTP orang tua'],
      ['Fotokopi KTP saksi (2 orang saksi)'], ['Meterai 10.000', 4, 'lembar'], ['Surat keterangan sehat'],
      ...(wanita ? [['Surat keterangan vaksin TT (Tetanus Toxoid)']] : []),
      ['Surat persetujuan mempelai (N4)'], ['Surat izin orang tua (N5)'], ['Surat keterangan belum kawin dari desa']
    ];
  }

  const TUGAS = [
    ['Lengkapi seluruh persyaratan nikah'],
    ['Daftar nikah online via web SIMKAH', 'Lokasi pernikahan harus sesuai dengan KUA kecamatan tempat pendaftaran nikah.'],
    ['Cetak bukti pendaftaran nikah'],
    ['Serahkan dokumen persyaratan dan konfirmasi ke KUA'],
    ['Pendaftaran diterima KUA', 'Akad paling cepat 10 hari kerja setelah pendaftaran diterima petugas KUA.'],
    ['Terima jadwal pemeriksaan nikah dan kursus calon pengantin'],
    ['Hadiri pemeriksaan bersama wali'],
    ['Pelaksanaan akad nikah'],
    ['Terima buku nikah dan kartu nikah digital']
  ];

  g.buatDataAwal = function (set) {
    const r = { set: Object.assign({ t: 'set', wanita: '', pria: '', tgl: '', batas: 0, jeda: 14, tamu: 0 }, set) };
    let u = 0;
    KAT.forEach(([id, grup, ikon, nama, links, items, dok]) => {
      r['k_' + id] = { t: 'kat', grup, ikon, nama, links, catatan: '', dok: !!dok, u: ++u };
      items.forEach(([n, qty = null, satuan = '', budget = 0, extra], i) => {
        r['i_' + id + (i + 1)] = Object.assign({
          t: 'item', kat: 'k_' + id, nama: n, mode: 'total', qty, satuan, budget, real: null,
          vendor: '', tempo: '', catatan: '', links: [], nilai: 0, cakup: [], opsi: [], pilih: '', bayar: [], selesai: false, u: i + 1
        }, extra);
      });
    });
    TUGAS.forEach(([nama, catatan = ''], i) => { r['t_kua' + (i + 1)] = { t: 'tugas', nama, catatan, tgl: '', selesai: false, u: i + 1 }; });
    return r;
  };
})(globalThis);
