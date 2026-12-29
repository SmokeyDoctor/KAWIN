/* Sinkronisasi lewat Firestore. Satu ruang = satu dokumen; tiap catatan punya kolom sendiri,
   jadi dua orang yang mengubah item berbeda tidak saling menimpa. */
window.Sync = (() => {
  const V = '12.6.0', K = 'nikah.kode', A = 'nikah.antre';
  let sdk, db, ref, henti, kode = null, status = 'lokal', cb = {};
  try { kode = localStorage.getItem(K); } catch { /* penyimpanan diblokir */ }

  const siap = () => !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.projectId);
  const setStatus = (s, pesan) => { if (s === status && !pesan) return; status = s; cb.status && cb.status(s, pesan); };

  const api = {
    muatSDK: async () => {
      const u = 'https://www.gstatic.com/firebasejs/' + V + '/';
      const [a, f] = await Promise.all([import(u + 'firebase-app.js'), import(u + 'firebase-firestore.js')]);
      return { ...f, initializeApp: a.initializeApp };
    }
  };

  async function muat() {
    if (db) return;
    if (!siap()) throw new Error('Config Firebase belum diisi.');
    sdk = await api.muatSDK();
    const app = sdk.initializeApp(window.FIREBASE_CONFIG);
    try {
      db = sdk.initializeFirestore(app, { localCache: sdk.persistentLocalCache({ tabManager: sdk.persistentMultipleTabManager() }) });
    } catch { db = sdk.getFirestore(app); }
  }

  const batasWaktu = (p, ms = 20000) => Promise.race([p, new Promise((_, g) => setTimeout(() => g(new Error('Server tidak menjawab. Cek internet lalu coba lagi.')), ms))]);
  const kemas = r => Object.fromEntries(Object.entries(r).map(([id, x]) => [id, JSON.stringify(x)]));
  function buka(m) {
    const r = {};
    for (const id in m || {}) { try { r[id] = JSON.parse(m[id]); } catch { /* lewati catatan rusak */ } }
    return r;
  }
  const antre = () => { try { return JSON.parse(localStorage.getItem(A)) || {}; } catch { return {}; } };
  const simpanKode = k => { kode = k; k ? localStorage.setItem(K, k) : localStorage.removeItem(K); };

  function kirimSekarang(p) {
    const f = {};
    for (const id in p) f['r.' + id] = p[id] === null ? sdk.deleteField() : JSON.stringify(p[id]);
    if (Object.keys(f).length) sdk.updateDoc(ref, f).catch(e => setStatus('gagal', e.message));
  }

  function dengar() {
    ref = sdk.doc(db, 'ruang', kode);
    const a = antre();
    kirimSekarang(a);
    localStorage.removeItem(A);
    henti && henti();
    henti = sdk.onSnapshot(ref, { includeMetadataChanges: true }, s => {
      if (!s.exists()) { if (!s.metadata.fromCache) setStatus('gagal', 'Ruang bersama tidak ditemukan.'); return; }
      cb.data && cb.data(buka(s.data().r));
      setStatus(s.metadata.fromCache ? 'offline' : s.metadata.hasPendingWrites ? 'mengirim' : 'tersambung');
    }, e => setStatus('gagal', e.message));
  }

  // Pakai deskriptor supaya kode dan status selalu nilai terbaru, bukan salinan awal.
  return Object.defineProperties(api, Object.getOwnPropertyDescriptors({
    siap,
    get kode() { return kode; },
    get status() { return status; },
    pasang(c) { cb = c; },
    async mulai() {
      if (!kode) return;
      setStatus('menyambung');
      try { await muat(); dengar(); }
      catch (e) { setStatus('offline', siap() ? '' : e.message); }
    },
    kirim(p) {
      if (!kode) return;
      if (ref) return kirimSekarang(p);
      localStorage.setItem(A, JSON.stringify({ ...antre(), ...p }));
    },
    async buat(r) {
      await muat();
      const huruf = 'abcdefghijkmnpqrstuvwxyz23456789';
      const k = Array.from(crypto.getRandomValues(new Uint8Array(26)), b => huruf[b % 32]).join('');
      await batasWaktu(sdk.setDoc(sdk.doc(db, 'ruang', k), { v: 1, r: kemas(r) }));
      simpanKode(k); localStorage.removeItem(A); dengar();
      return k;
    },
    async gabung(k) {
      if (!/^[a-z0-9]{26}$/.test(k)) throw new Error('Kode ruang tidak valid.');
      await muat();
      const s = await batasWaktu(sdk.getDocFromServer(sdk.doc(db, 'ruang', k)));
      if (!s.exists()) throw new Error('Ruang bersama tidak ditemukan. Minta link baru.');
      const r = buka(s.data().r);
      simpanKode(k); localStorage.removeItem(A); dengar();
      return r;
    },
    gantiSemua(r) {
      if (!kode) return;
      if (!ref) throw new Error('Belum tersambung. Coba lagi saat online.');
      sdk.setDoc(ref, { v: 1, r: kemas(r) }).catch(e => setStatus('gagal', e.message));
    },
    keluar() { henti && henti(); henti = ref = null; simpanKode(null); localStorage.removeItem(A); setStatus('lokal'); }
  }));
})();
