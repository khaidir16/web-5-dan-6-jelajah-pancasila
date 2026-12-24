# JELAJAH Pancasila — Discovery & Inquiry Terpadu

Website laboratorium pembelajaran **Discovery Learning** dan **Inquiry Learning** terpadu untuk mata kuliah/praktik Pendidikan Pancasila SD. Pengguna: **mahasiswa** (calon guru SD) dan **dosen**.

| Model | Cocok untuk | Contoh materi di website |
|---|---|---|
| Discovery Learning | Pemahaman konsep secara mandiri | 3 misi penemuan: lima simbol sila di perisai, angka rahasia bulu Garuda (17-8-1945, Bhinneka Tunggal Ika, khatulistiwa), dari simbol ke perilaku |
| Inquiry Learning | Rasa ingin tahu dan penyelidikan | 3 penyelidikan hak & kewajiban: di rumah, di sekolah (perpustakaan), di masyarakat (taman RT) |

Alur terpadu: **rangsangan & dugaan → menemukan konsep (Discovery) → menyelidiki penerapan (Inquiry) → simpulkan & bertindak**. Setiap misi Discovery menautkan ke penyelidikan Inquiry yang relevan.

## Fitur

- **Materi**: konsep, sintaks Discovery (6 tahap, Syah) dan Inquiry (6 tahap, Sanjaya), pemetaan integrasi, alokasi waktu, asesmen, makna lambang Garuda Pancasila, hak & kewajiban, CP.
- **Misi penemuan (Discovery)**: 6 tahap berurutan yang terkunci; stimulus bergambar (SVG); dugaan sementara dikunci permanen; kartu petunjuk yang harus dibuka; pencocokan data dengan umpan balik per baris dan jumlah percobaan; pembuktian dengan *diff* kata dugaan→revisi; generalisasi dibandingkan rumusan konsep.
- **Penyelidikan (Inquiry)**: orientasi & pengetahuan awal; memilih rumusan masalah terbaik (umpan balik) dan menulis rumusan sendiri; hipotesis dikunci permanen; tabel data dari wawancara/observasi/dokumen; uji hipotesis lewat klasifikasi hak–kewajiban + keputusan berbasis bukti; kesimpulan dengan *diff* terhadap hipotesis, rencana aksi, dan sila terkait.
- **Kuis evaluasi**: bank 30 soal berlabel LOTS (C1–C2), MOTS (C3), dan HOTS (C4–C6). Tiap percobaan mengambil 15 soal acak (8 LOTS, 2 MOTS, 5 HOTS), menampilkan pembahasan, skor per level, dan KKM 75.
- **Cek pemahaman**: 3 soal singkat di akhir setiap misi dan penyelidikan bawaan.
- **Refleksi & penilaian sikap**: 8 pertanyaan refleksi, penilaian diri 6 dimensi Profil Pelajar Pancasila (skala 1–4, predikat), penilaian antarteman.
- **LKPD**: Discovery/Inquiry, versi kosong atau terisi; cetak/simpan PDF dan unduh `.doc` (Word).
- **Portofolio**: ringkasan, rincian, ekspor `.json` untuk dosen, pemulihan cadangan, impor umpan balik dosen.
- **Mode dosen**: impor banyak portofolio, rubrik analitik 0–4 berbobot (Discovery & Inquiry), nilai akhir (40% Discovery + 40% Inquiry + 20% kuis terbaik), catatan, ekspor umpan balik `.json` dan rekap `.csv`.
- **Analitik kelas** (Mode dosen): sebaran nilai huruf, rata-rata per kriteria rubrik, analisis butir kuis (indeks kesukaran), sebaran tahap terhenti per kegiatan, rata-rata penilaian diri per dimensi.
- **Penanda keaslian**: portofolio, umpan balik, dan paket konten diberi segel checksum. Dosen melihat status "utuh", "diubah", atau "tanpa segel". Umpan balik yang diubah ditolak. Ini hanya mendeteksi perubahan berkas biasa, bukan pengaman mutlak, karena tidak ada server.
- **Generator modul ajar**: komponen Kurikulum Merdeka (informasi umum, komponen inti, lampiran) disusun dari misi/penyelidikan terpilih, termasuk kegiatan per sintaks, alokasi waktu, asesmen, rubrik, dan LKPD. Bisa dicetak atau diunduh `.doc`.
- **Mode kelas**: tampilan proyektor tanpa menu, satu tahap sintaks per layar, kartu petunjuk dibuka satu per satu, kunci jawaban dapat disembunyikan, timer per tahap, tombol ←/→ dan Esc, pengacak kelompok.
- **Editor konten**: buat, sunting, dan hapus misi Discovery serta penyelidikan Inquiry sendiri. Konten divalidasi, ikut terekspor di portofolio, dan bisa dibagikan sebagai paket konten `.json`.
- **Portal 10 model**: tabel 10 model pembelajaran beserta website laboratoriumnya dan rekomendasi model menurut tujuan pembelajaran. Perbarui `SITES` di `js/data.js` saat website lain dipublikasikan.
- **Foto bukti**: data Inquiry dapat diberi foto yang dikompres di browser (maks. 640 px, JPEG), maksimal 6 foto per penyelidikan, dengan peringatan bila penyimpanan hampir penuh. Di perangkat dosen, foto hanya ditampilkan selama sesi impor dan tidak disimpan, supaya penyimpanan nilai tidak penuh. Nilai dosen disimpan di kunci terpisah (`jelajah.dosen.nilai.v1`).
- **Bisa dipakai offline (PWA)**: setelah dibuka sekali, website berjalan tanpa internet dan dapat dipasang di HP/laptop.
- **Aksesibilitas**: ukuran teks, kontras tinggi, kurangi animasi, tombol "Bacakan" (Web Speech API browser, tanpa server).

Semua data tersimpan di **localStorage** browser (kunci `jelajah.v1`, terpisah dari website lain). Tidak ada server, akun, atau API berbayar.

> Mode dosen tidak memakai login; data dosen hanya tersimpan di perangkat yang dipakai. Gunakan perangkat pribadi.

### Desain

- Warna identitas: teal untuk Discovery dan oranye untuk Inquiry. Halaman Penyelidikan otomatis memakai warna oranye. Emas dipakai sebagai aksen.
- Latar bermotif kawung tipis, hero dengan ilustrasi SVG, kartu kegiatan berkepala gradien, cincin progres, dan 10 lencana pencapaian (Beranda dan Portofolio).
- Konfeti muncul saat misi atau penyelidikan tuntas dan saat kuis lulus. Konfeti tidak tampil bila "Kurangi animasi" aktif atau sistem meminta gerak dikurangi.
- Huruf Plus Jakarta Sans disimpan di `assets/fonts` (lisensi SIL Open Font License, lihat `assets/fonts/OFL.txt`) sehingga tetap tampil saat offline.
- Animasi:
  - transisi masuk halaman, kartu yang muncul bertahap saat digulir, angka statistik yang menghitung naik, dan cincin progres yang terisi
  - hero hidup: gumpalan cahaya bergerak, teks berkilau, kaca pembesar bergoyang, dan bintang berkelip
  - lencana berkilau dan popup "Lencana baru!" saat lencana baru diraih
  - goyang untuk jawaban salah dan denyut untuk jawaban benar
  - efek riak saat tombol diklik, denyut pada tahap yang sedang aktif, dan slide antartahap di Mode Kelas
  
  Animasi hanya berjalan saat pindah halaman (bukan saat render ulang) dan otomatis mati bila "Kurangi animasi" aktif atau sistem meminta gerak dikurangi.
- Mode kontras tinggi menimpa semua warna, gradien, dan motif.

### Dukungan perangkat (Android & iOS)

Diuji dengan emulasi Pixel 7, Galaxy S9+, Galaxy Tab S4 (Chromium) serta iPhone SE, iPhone 15 Pro Max, iPad Mini (WebKit, mesin Safari). Ini emulasi; uji di perangkat asli tetap disarankan.

Perbedaan yang ditangani:

| Hal | Android (Chrome) | iPhone/iPad (Safari) |
|---|---|---|
| Pasang aplikasi | Tombol "Pasang aplikasi" atau menu ⋮ → Instal aplikasi | Bagikan → Tambahkan ke Layar Utama (petunjuk tampil di Pengaturan) |
| Penyimpanan data | Diminta permanen lewat `navigator.storage.persist()` | Safari dapat menghapus data situs yang 7 hari tidak dibuka; peringatan tampil di Pengaturan dan Portofolio |
| Layar penuh Mode Kelas | Didukung | iPad memakai awalan webkit; di iPhone tombolnya disembunyikan |
| Unduh berkas | Unduhan biasa | Saat dipasang di Layar Utama, berkas dibagikan lewat lembar Bagikan |
| Poni & garis home | – | Area aman (`env(safe-area-inset-*)`) untuk header, toast, dan popup |

Untuk semua perangkat sentuh: efek hover tidak "lengket" setelah diketuk, grid tidak meluber di layar 320 px, kolom isian 16 px (tidak memicu zoom di iOS), dan Mode Kelas bisa digeser kiri/kanan untuk pindah tahap.

### Lambang negara

Website ini tidak menampilkan gambar resmi Garuda Pancasila. Pasal 52 UU No. 24 Tahun 2009 tidak mencantumkan website sebagai penggunaan yang diizinkan, dan Pasal 57 huruf d melarang penggunaan lambang negara di luar yang diatur. Ilustrasi di misi Garuda hanya penanda. Peserta didik diarahkan mengamati lambang yang wajib terpasang di ruang kelas (Pasal 51), dan website menautkan ke sumber luar untuk melihat gambar resminya.

Arsitektur, tampilan, dan fondasi (router, penyimpanan, rubrik berbobot, diff kata, portofolio, mode dosen) mengikuti website PRAKARSA (PBL + PjBL) agar seragam.

## Menjalankan

Tanpa build. Buka `index.html` langsung di browser, atau jalankan server statis:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Versi online: https://khaidir16.github.io/web-5-dan-6-jelajah-pancasila/ (GitHub Pages dari branch `main`).

Deploy ke hosting statis lain (Vercel, Netlify) juga bisa dengan mengunggah seluruh folder. Mode offline hanya aktif bila dibuka lewat `http://localhost` atau `https://`.

**Setiap kali mengubah berkas, naikkan `VERSION` di `sw.js`** (mis. `jelajah-v6`) dan pastikan daftar `ASSETS` memuat semua berkas. Jika tidak, pengguna lama tetap memakai berkas dari cache.

## Struktur

```
index.html
css/style.css
assets/logo.svg, assets/icon-*.png
assets/fonts/         Plus Jakarta Sans (woff2) + OFL.txt
manifest.webmanifest  manifest PWA
sw.js                 service worker (cache offline)
js/core.js            logika murni (diff, rubrik, kuis, pencocokan, sikap, validasi, CSV,
                      segel checksum, analisis butir, alokasi waktu, validasi konten)
js/data.js            konten (sila, sintaks, misi, penyelidikan, kuis, rubrik, refleksi)
js/app/base.js        state, penyimpanan, helper UI, TTS
js/app/home.js        beranda, materi, pengaturan
js/app/discovery.js   misi penemuan (Discovery)
js/app/inquiry.js     penyelidikan (Inquiry)
js/app/evaluasi.js    kuis, refleksi, penilaian sikap
js/app/lkpd.js        generator LKPD
js/app/modul.js       generator modul ajar
js/app/kelas.js       mode kelas (proyektor)
js/app/portal.js      portal 10 model
js/app/konten.js      editor konten
js/app/portofolio.js  portofolio & tampilan rincian
js/app/dosen.js       mode dosen
js/app/main.js        router & delegasi event
tests/test_app.py     uji Playwright (logika inti, alur E2E, alat guru, offline)
```

## Pengujian

Memerlukan Python dengan paket `playwright` dan Chromium:

```bash
python3 tests/test_app.py
# Lintas perangkat (WebKit perlu `python3 -m playwright install webkit` beserta pustaka sistemnya):
TEST_BROWSER=chromium TEST_DEVICE="Pixel 7" python3 tests/test_app.py
TEST_BROWSER=webkit TEST_DEVICE="iPhone SE" python3 tests/test_app.py
```

## Catatan konten

Makna lambang negara merujuk UU No. 24 Tahun 2009. Ringkasan CP disusun untuk keperluan perkuliahan; rujuk dokumen CP resmi terbaru dari Kemendikdasmen sebelum menyusun modul ajar.
