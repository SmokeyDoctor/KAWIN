# Panduan Budget Nikah

Aplikasi ini berupa file statis, jadi bisa jalan di GitHub Pages tanpa hosting.

## 1. Pasang di GitHub Pages

1. Buat repositori baru di GitHub, misalnya `budget-nikah`.
2. Klik **Add file > Upload files**, lalu unggah **isi folder `budget-nikah` ini saja**.
   Jangan unggah folder `BUCKET SYSTEM` di atasnya, karena di sana ada data nasabah.
3. Buka **Settings > Pages**. Pada **Source** pilih *Deploy from a branch*, lalu pilih branch `main`, folder `/ (root)`, dan klik **Save**.
4. Tunggu beberapa menit, lalu buka `https://USERNAME.github.io/budget-nikah/` di HP.
5. Pasang seperti aplikasi: di Chrome Android pilih **⋮ > Tambahkan ke layar utama**, di iPhone lewat Safari pilih **Bagikan > Tambah ke Layar Utama**.

Isi repositori publik bisa dibaca orang, termasuk daftar item dan harga awal di `data.js`.
Nama, tanggal, tabungan, dan semua yang diisi di aplikasi tidak ikut tersimpan di GitHub.

## 2. Aktifkan sinkronisasi 2 HP

Tanpa langkah ini aplikasi tetap jalan, tetapi data hanya ada di masing-masing HP.

1. Buka https://console.firebase.google.com dan buat proyek baru. Google Analytics tidak perlu.
2. Buka **Firestore Database > Create database**. Pilih lokasi terdekat (misalnya `asia-southeast2`, Jakarta) dan **production mode**.
3. Di tab **Rules**, ganti semua isinya dengan isi file `firestore.rules`, lalu klik **Publish**.
4. Buka **Project settings > General > Your apps**, klik ikon web `</>`, beri nama, lalu salin `firebaseConfig`.
5. Isi `firebase-config.js` seperti contoh di dalamnya, lalu unggah ulang file itu ke GitHub.
6. Buka aplikasinya, masuk ke **Lainnya > Pengaturan > Buat ruang bersama**, lalu **Undang pasangan**.
7. Pasangan membuka link itu dan menekan **Gabung**.

Penting:

- Karena tidak ada login, **link undangan berfungsi sebagai kunci**. Siapa pun yang punya link bisa melihat dan mengubah data.
- Di iPhone, aplikasi di layar utama menyimpan data terpisah dari Safari. Setelah dipasang, buka dari layar utama lalu tempel link lewat **Pengaturan > Punya link**.
- `apiKey` Firebase memang boleh terlihat. Yang melindungi data adalah Rules pada langkah 3.

## 3. Cadangan

Sesekali buka **Pengaturan > Unduh cadangan**, terutama sebelum ganti HP atau menghapus data browser.
