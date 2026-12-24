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
- **Kuis evaluasi**: 15 soal acak dengan pembahasan dan KKM 75.
- **Refleksi & penilaian sikap**: 8 pertanyaan refleksi, penilaian diri 6 dimensi Profil Pelajar Pancasila (skala 1–4, predikat), penilaian antarteman.
- **LKPD**: Discovery/Inquiry, versi kosong atau terisi; cetak/simpan PDF dan unduh `.doc` (Word).
- **Portofolio**: ringkasan, rincian, ekspor `.json` untuk dosen, pemulihan cadangan, impor umpan balik dosen.
- **Mode dosen**: impor banyak portofolio, rubrik analitik 0–4 berbobot (Discovery & Inquiry), nilai akhir (40% Discovery + 40% Inquiry + 20% kuis terbaik), catatan, ekspor umpan balik `.json` dan rekap `.csv`.
- **Aksesibilitas**: ukuran teks, kontras tinggi, kurangi animasi, tombol "Bacakan" (Web Speech API browser, tanpa server).

Semua data tersimpan di **localStorage** browser (kunci `jelajah.v1`, terpisah dari website lain). Tidak ada server, akun, atau API berbayar.

> Mode dosen tidak memakai login; data dosen hanya tersimpan di perangkat yang dipakai. Gunakan perangkat pribadi.

Arsitektur, tampilan, dan fondasi (router, penyimpanan, rubrik berbobot, diff kata, portofolio, mode dosen) mengikuti website PRAKARSA (PBL + PjBL) agar seragam.

## Menjalankan

Tanpa build. Buka `index.html` langsung di browser, atau jalankan server statis:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Deploy: unggah seluruh folder ke hosting statis (Vercel, Netlify, GitHub Pages).

## Struktur

```
index.html
css/style.css
assets/logo.svg
js/core.js            logika murni (diff, rubrik, kuis, pencocokan, sikap, validasi, CSV)
js/data.js            konten (sila, sintaks, misi, penyelidikan, kuis, rubrik, refleksi)
js/app/base.js        state, penyimpanan, helper UI, TTS
js/app/home.js        beranda, materi, pengaturan
js/app/discovery.js   misi penemuan (Discovery)
js/app/inquiry.js     penyelidikan (Inquiry)
js/app/evaluasi.js    kuis, refleksi, penilaian sikap
js/app/lkpd.js        generator LKPD
js/app/portofolio.js  portofolio & tampilan rincian
js/app/dosen.js       mode dosen
js/app/main.js        router & delegasi event
tests/test_app.py     uji Playwright (logika inti + alur E2E)
```

## Pengujian

Memerlukan Python dengan paket `playwright` dan Chromium:

```bash
python3 tests/test_app.py
```

## Catatan konten

Makna lambang negara merujuk UU No. 24 Tahun 2009. Ringkasan CP disusun untuk keperluan perkuliahan; rujuk dokumen CP resmi terbaru dari Kemendikdasmen sebelum menyusun modul ajar.
