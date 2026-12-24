/* Konten pembelajaran JELAJAH: Discovery + Inquiry Learning terpadu untuk Pendidikan Pancasila SD. */
(function (root) {
  "use strict";

  const SILA = [
    { n: 1, nama: "Ketuhanan Yang Maha Esa", simbol: "Bintang", ikon: "★" },
    { n: 2, nama: "Kemanusiaan yang Adil dan Beradab", simbol: "Rantai", ikon: "⛓" },
    { n: 3, nama: "Persatuan Indonesia", simbol: "Pohon Beringin", ikon: "🌳" },
    { n: 4, nama: "Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan", simbol: "Kepala Banteng", ikon: "🐂" },
    { n: 5, nama: "Keadilan Sosial bagi Seluruh Rakyat Indonesia", simbol: "Padi dan Kapas", ikon: "🌾" },
  ];

  // Sintaks Discovery Learning (Syah, 2004; dipakai dalam panduan Kurikulum 2013/Merdeka).
  const DISC_SYNTAX = [
    { n: 1, nama: "Pemberian rangsangan (stimulation)", guru: "Menyajikan gambar, benda, atau peristiwa yang memancing rasa ingin tahu tanpa langsung menjelaskan konsepnya.", siswa: "Mengamati stimulus dan menuliskan hal-hal yang menarik perhatian." },
    { n: 2, nama: "Identifikasi masalah (problem statement)", guru: "Memberi kesempatan siswa mengajukan pertanyaan dan dugaan sementara.", siswa: "Menyusun pertanyaan dan merumuskan dugaan sementara (hipotesis) atas stimulus." },
    { n: 3, nama: "Pengumpulan data (data collection)", guru: "Menyediakan sumber belajar dan petunjuk yang terarah.", siswa: "Membaca kartu petunjuk/sumber, mengamati, dan mencatat informasi penting." },
    { n: 4, nama: "Pengolahan data (data processing)", guru: "Membimbing siswa mengelompokkan, mencocokkan, dan menafsirkan data.", siswa: "Mencocokkan dan mengelompokkan data hingga menemukan pola." },
    { n: 5, nama: "Pembuktian (verification)", guru: "Mengajak siswa memeriksa kembali dugaan awal dengan hasil pengolahan data.", siswa: "Membuktikan benar-tidaknya dugaan dan merevisinya bila perlu." },
    { n: 6, nama: "Menarik kesimpulan (generalization)", guru: "Membantu siswa merumuskan konsep umum dan meluruskan miskonsepsi.", siswa: "Merumuskan kesimpulan/konsep dengan kalimat sendiri." },
  ];

  // Sintaks Inquiry Learning (Sanjaya, 2006).
  const INQ_SYNTAX = [
    { n: 1, nama: "Orientasi", guru: "Membangun suasana responsif, menyampaikan tujuan, dan menyajikan fenomena.", siswa: "Mengamati fenomena dan mengungkapkan pengetahuan awal." },
    { n: 2, nama: "Merumuskan masalah", guru: "Membimbing siswa merumuskan pertanyaan yang dapat diselidiki.", siswa: "Memilih dan menulis rumusan masalah dalam bentuk pertanyaan." },
    { n: 3, nama: "Merumuskan hipotesis", guru: "Mendorong siswa menebak jawaban sementara yang masuk akal.", siswa: "Menuliskan hipotesis (jawaban sementara) atas rumusan masalah." },
    { n: 4, nama: "Mengumpulkan data", guru: "Memfasilitasi observasi, wawancara, atau telaah dokumen sederhana.", siswa: "Mengumpulkan dan mencatat data dari berbagai sumber." },
    { n: 5, nama: "Menguji hipotesis", guru: "Membimbing siswa menilai data untuk menerima atau menolak hipotesis.", siswa: "Mengelompokkan data dan memutuskan apakah hipotesis diterima, sebagian, atau ditolak." },
    { n: 6, nama: "Merumuskan kesimpulan", guru: "Membantu siswa menyimpulkan secara tepat dan menindaklanjutinya dengan aksi.", siswa: "Menuliskan kesimpulan berdasarkan bukti dan rencana aksi nyata." },
  ];

  const INTEGRATION_FLOW = [
    { label: "Rangsangan & dugaan", detail: "Mengamati simbol/fenomena dan mengajukan dugaan (Discovery 1–2)" },
    { label: "Menemukan konsep", detail: "Mengumpulkan, mengolah, dan membuktikan data hingga konsep ditemukan (Discovery 3–5)" },
    { label: "Menyelidiki penerapan", detail: "Konsep dipakai untuk menyelidiki hak & kewajiban di sekitar (Inquiry 1–4)" },
    { label: "Simpulkan & bertindak", detail: "Generalisasi konsep, uji hipotesis, simpulan, dan aksi (Discovery 6 + Inquiry 5–6)" },
  ];

  const SILA_OPTIONS = SILA.map((s) => ({ value: String(s.n), label: `Sila ${s.n} — ${s.nama}` }));

  // ---------- Misi Discovery ----------
  const MISSIONS = [
    {
      id: "simbol-sila",
      lencana: "Ahli Simbol Sila",
      ikon: "🛡️",
      tujuan: ["Peserta didik dapat mengidentifikasi lima simbol pada perisai Garuda Pancasila.", "Peserta didik dapat memasangkan setiap simbol dengan sila yang dilambangkannya beserta alasannya.", "Peserta didik dapat menyimpulkan hubungan sifat simbol dengan nilai sila."],
      pemahaman: "Setiap simbol pada perisai Garuda dipilih karena sifatnya menggambarkan nilai sila yang dilambangkannya.",
      cek: [
        { id: "c1", soal: "Simbol yang melambangkan sila ke-3 adalah …", opsi: ["Bintang", "Pohon beringin", "Rantai", "Padi dan kapas"], answer: 1 },
        { id: "c2", soal: "Padi dan kapas dipilih untuk sila ke-5 karena …", opsi: ["Warnanya indah", "Melambangkan pangan dan sandang yang harus dinikmati semua orang secara adil", "Mudah digambar", "Tumbuh di sawah"], answer: 1 },
        { id: "c3", soal: "Mata rantai bulat dan persegi yang saling mengait menggambarkan …", opsi: ["Manusia yang saling membutuhkan dan menghormati", "Rantai kapal", "Kekuatan besi", "Jumlah pulau"], answer: 0 },
      ],
      judul: "Lima Simbol di Dada Garuda",
      fase: "Fase A–B (Kelas 2–4)",
      tema: "Simbol sila Pancasila",
      visual: "perisai",
      ringkas: "Menemukan pasangan simbol dan sila Pancasila dari sifat-sifat setiap simbol.",
      narasi: [
        "Di dinding kelas tergantung lambang Garuda Pancasila. Di dada Garuda ada sebuah perisai berisi lima gambar: bintang, rantai, pohon beringin, kepala banteng, serta padi dan kapas.",
        "Tika bertanya kepada teman-temannya, \"Mengapa gambarnya bukan mobil, rumah, atau bunga? Apakah setiap gambar punya arti?\" Teman-teman Tika pun penasaran.",
      ],
      pemantik: ["Gambar apa saja yang ada di perisai?", "Mengapa jumlah gambarnya lima?", "Apakah setiap gambar mewakili sesuatu?"],
      clues: [
        { id: "c1", ikon: "★", judul: "Bintang", isi: "Bintang bersinar memancarkan cahaya. Cahaya dimaknai sebagai petunjuk hidup dari Tuhan bagi setiap manusia." },
        { id: "c2", ikon: "⛓", judul: "Rantai", isi: "Rantai tersusun dari mata rantai bulat dan persegi yang saling mengait tanpa putus, seperti manusia yang saling membutuhkan dan saling menghormati." },
        { id: "c3", ikon: "🌳", judul: "Pohon beringin", isi: "Pohon beringin besar dan rindang sehingga banyak orang dapat berteduh di bawahnya. Akarnya menjalar ke mana-mana, seperti rakyat Indonesia yang berasal dari berbagai daerah tetapi tetap satu." },
        { id: "c4", ikon: "🐂", judul: "Kepala banteng", isi: "Banteng adalah hewan yang suka berkumpul bersama kawanannya, seperti orang yang berkumpul untuk bermusyawarah mengambil keputusan." },
        { id: "c5", ikon: "🌾", judul: "Padi dan kapas", isi: "Padi menjadi makanan (pangan) dan kapas menjadi bahan pakaian (sandang). Keduanya kebutuhan pokok yang harus dapat dinikmati semua orang secara adil." },
      ],
      matching: {
        instruksi: "Cocokkan setiap simbol dengan sila yang dilambangkannya.",
        options: SILA_OPTIONS,
        items: [
          { id: "m1", teks: "★ Bintang", key: "1", alasan: "Cahaya bintang = petunjuk dari Tuhan → Ketuhanan Yang Maha Esa." },
          { id: "m2", teks: "⛓ Rantai", key: "2", alasan: "Mata rantai yang saling mengait = manusia saling menghormati → Kemanusiaan." },
          { id: "m3", teks: "🌳 Pohon beringin", key: "3", alasan: "Tempat berteduh bersama, akar menjalar = persatuan rakyat." },
          { id: "m4", teks: "🐂 Kepala banteng", key: "4", alasan: "Hewan yang suka berkumpul = musyawarah." },
          { id: "m5", teks: "🌾 Padi dan kapas", key: "5", alasan: "Pangan dan sandang untuk semua = keadilan sosial." },
        ],
      },
      konsep: [
        "Setiap sila Pancasila dilambangkan oleh satu simbol pada perisai Garuda.",
        "Simbol dipilih karena sifatnya menggambarkan nilai sila.",
        "Bintang–sila 1, rantai–sila 2, beringin–sila 3, banteng–sila 4, padi-kapas–sila 5.",
      ],
      kesimpulanModel: "Perisai Garuda memuat lima simbol yang masing-masing melambangkan satu sila: bintang (sila 1), rantai (sila 2), pohon beringin (sila 3), kepala banteng (sila 4), serta padi dan kapas (sila 5). Simbol-simbol itu dipilih karena sifatnya mencerminkan nilai sila yang dilambangkannya.",
      inquiry: "sekolah",
    },
    {
      id: "rahasia-garuda",
      lencana: "Detektif Garuda",
      ikon: "🦅",
      tujuan: ["Peserta didik dapat mengidentifikasi jumlah bulu pada lambang Garuda Pancasila.", "Peserta didik dapat menjelaskan hubungan jumlah bulu dengan tanggal proklamasi kemerdekaan.", "Peserta didik dapat menjelaskan makna semboyan Bhinneka Tunggal Ika dan garis hitam pada perisai."],
      pemahaman: "Lambang Garuda Pancasila merekam peristiwa proklamasi dan semangat persatuan dalam keberagaman.",
      cek: [
        { id: "c1", soal: "Bulu ekor Garuda berjumlah 8 karena …", opsi: ["Agustus adalah bulan ke-8", "Ada 8 pulau besar", "Ada 8 sila", "Jumlahnya acak"], answer: 0 },
        { id: "c2", soal: "Bhinneka Tunggal Ika berarti …", opsi: ["Bersatu kita teguh", "Berbeda-beda tetapi tetap satu", "Merdeka atau mati", "Gotong royong"], answer: 1 },
        { id: "c3", soal: "Jumlah bulu 17-8-19-45 bila dibaca berurutan berarti …", opsi: ["Tanggal proklamasi 17 Agustus 1945", "Jumlah provinsi", "Tahun Garuda dibuat", "Nomor undang-undang"], answer: 0 },
      ],
      judul: "Angka Rahasia pada Bulu Garuda",
      fase: "Fase B (Kelas 3–4)",
      tema: "Lambang negara Garuda Pancasila",
      visual: "garuda",
      ringkas: "Menghitung bulu Garuda dan menemukan hubungannya dengan hari kemerdekaan serta makna bagian lambang lainnya.",
      narasi: [
        "Pak Guru menempelkan gambar besar Garuda Pancasila dan berkata, \"Lambang negara kita menyimpan angka rahasia. Siapa yang bisa menemukannya?\"",
        "Bayu memperhatikan bulu-bulu Garuda. Nadia melihat pita yang dicengkeram kaki Garuda dan garis hitam tebal di tengah perisai. Mereka mulai menduga-duga.",
      ],
      pemantik: ["Mengapa jumlah bulu Garuda tidak sembarangan?", "Tulisan apa yang ada pada pita?", "Apa arti garis hitam di tengah perisai?"],
      clues: [
        { id: "c1", ikon: "🪶", judul: "Bulu sayap", isi: "Jika dihitung, bulu pada setiap sayap Garuda berjumlah 17 helai." },
        { id: "c2", ikon: "🪶", judul: "Bulu ekor", isi: "Bulu pada ekor Garuda berjumlah 8 helai." },
        { id: "c3", ikon: "🪶", judul: "Bulu pangkal ekor", isi: "Bulu di pangkal ekor (di bawah perisai) berjumlah 19 helai." },
        { id: "c4", ikon: "🪶", judul: "Bulu leher", isi: "Bulu pada leher Garuda berjumlah 45 helai." },
        { id: "c5", ikon: "📅", judul: "Catatan sejarah", isi: "Indonesia memproklamasikan kemerdekaan pada tanggal 17 Agustus 1945. Agustus adalah bulan ke-8." },
        { id: "c6", ikon: "🎗️", judul: "Pita dan perisai", isi: "Kaki Garuda mencengkeram pita bertuliskan \"Bhinneka Tunggal Ika\" yang berarti berbeda-beda tetapi tetap satu. Garis hitam tebal di tengah perisai menggambarkan garis khatulistiwa yang melintasi Indonesia." },
      ],
      matching: {
        instruksi: "Cocokkan setiap bagian lambang dengan maknanya.",
        options: [
          { value: "tgl", label: "Tanggal 17 (hari kemerdekaan)" },
          { value: "bln", label: "Bulan ke-8, Agustus" },
          { value: "thn19", label: "Angka 19 pada tahun 1945" },
          { value: "thn45", label: "Angka 45 pada tahun 1945" },
          { value: "bti", label: "Berbeda-beda tetapi tetap satu" },
          { value: "khat", label: "Garis khatulistiwa" },
        ],
        items: [
          { id: "m1", teks: "17 helai bulu sayap", key: "tgl", alasan: "Sesuai tanggal proklamasi, 17." },
          { id: "m2", teks: "8 helai bulu ekor", key: "bln", alasan: "Agustus adalah bulan ke-8." },
          { id: "m3", teks: "19 helai bulu pangkal ekor", key: "thn19", alasan: "Dua angka awal tahun 1945." },
          { id: "m4", teks: "45 helai bulu leher", key: "thn45", alasan: "Dua angka akhir tahun 1945." },
          { id: "m5", teks: "Pita yang dicengkeram", key: "bti", alasan: "Semboyan Bhinneka Tunggal Ika." },
          { id: "m6", teks: "Garis hitam tebal di tengah perisai", key: "khat", alasan: "Indonesia dilalui garis khatulistiwa." },
        ],
      },
      konsep: [
        "Jumlah bulu Garuda (17–8–19–45) melambangkan tanggal proklamasi 17-8-1945.",
        "Pita bertuliskan Bhinneka Tunggal Ika berarti berbeda-beda tetapi tetap satu.",
        "Garis hitam tebal di perisai melambangkan garis khatulistiwa.",
      ],
      kesimpulanModel: "Garuda Pancasila adalah lambang negara Indonesia. Bulu sayapnya 17, bulu ekor 8, bulu pangkal ekor 19, dan bulu leher 45 sehingga melambangkan tanggal proklamasi 17 Agustus 1945. Pita yang dicengkeram bertuliskan Bhinneka Tunggal Ika (berbeda-beda tetapi tetap satu), dan garis hitam di tengah perisai melambangkan garis khatulistiwa.",
      inquiry: "masyarakat",
    },
    {
      id: "simbol-perilaku",
      lencana: "Duta Perilaku Pancasila",
      ikon: "🤝",
      tujuan: ["Peserta didik dapat mengidentifikasi nilai setiap sila.", "Peserta didik dapat memasangkan perilaku sehari-hari dengan sila yang paling tercermin.", "Peserta didik dapat memberi contoh perilaku sesuai sila di rumah, sekolah, dan masyarakat."],
      pemahaman: "Nilai Pancasila hidup dalam perilaku sehari-hari, bukan hanya pada lambang.",
      cek: [
        { id: "c1", soal: "Berbagi bekal dengan teman yang tidak membawa mencerminkan sila ke- …", opsi: ["1", "2", "4", "5"], answer: 3 },
        { id: "c2", soal: "Memilih ketua kelas lewat musyawarah mencerminkan sila ke- …", opsi: ["1", "3", "4", "5"], answer: 2 },
        { id: "c3", soal: "Bermain bersama teman yang berbeda suku mencerminkan sila ke- …", opsi: ["2", "3", "4", "5"], answer: 1 },
      ],
      judul: "Dari Simbol ke Perilaku",
      fase: "Fase B (Kelas 3–4)",
      tema: "Nilai sila dalam perilaku sehari-hari",
      visual: "perilaku",
      ringkas: "Menemukan sila yang tercermin dalam perilaku sehari-hari di rumah, sekolah, dan masyarakat.",
      narasi: [
        "Kelas 4 membuat album foto kegiatan sehari-hari: berdoa sebelum belajar, menolong teman yang jatuh, bermain bersama teman dari suku lain, memilih ketua kelas, dan berbagi bekal.",
        "Bu Guru bertanya, \"Kalau simbol Pancasila bisa 'hidup', di foto mana kita bisa melihatnya?\" Siswa diminta mencari hubungan antara perilaku dan sila.",
      ],
      pemantik: ["Apakah nilai Pancasila hanya ada di lambang?", "Perilaku mana yang menunjukkan sila tertentu?", "Bisakah satu perilaku mencerminkan lebih dari satu sila?"],
      clues: [
        { id: "c1", ikon: "★", judul: "Nilai sila 1", isi: "Percaya dan takwa kepada Tuhan, beribadah, serta menghormati teman yang berbeda agama." },
        { id: "c2", ikon: "⛓", judul: "Nilai sila 2", isi: "Menyayangi sesama, menolong, tidak mengejek, dan memperlakukan orang lain dengan adil dan sopan." },
        { id: "c3", ikon: "🌳", judul: "Nilai sila 3", isi: "Rukun, mau berteman dengan siapa saja, cinta tanah air, dan bangga pada keberagaman." },
        { id: "c4", ikon: "🐂", judul: "Nilai sila 4", isi: "Bermusyawarah, menghargai pendapat, dan menerima keputusan bersama." },
        { id: "c5", ikon: "🌾", judul: "Nilai sila 5", isi: "Adil, mau berbagi, menghargai hasil karya orang lain, serta seimbang antara hak dan kewajiban." },
      ],
      matching: {
        instruksi: "Pilih sila yang paling tercermin pada setiap perilaku.",
        options: SILA_OPTIONS,
        items: [
          { id: "m1", teks: "Berdoa bersama sebelum pelajaran dimulai", key: "1", alasan: "Beribadah dan bertakwa kepada Tuhan." },
          { id: "m2", teks: "Menolong teman yang terjatuh di lapangan", key: "2", alasan: "Menyayangi dan menolong sesama." },
          { id: "m3", teks: "Bermain bersama teman yang berbeda suku", key: "3", alasan: "Rukun dalam keberagaman." },
          { id: "m4", teks: "Memilih ketua kelas melalui musyawarah", key: "4", alasan: "Keputusan bersama lewat musyawarah." },
          { id: "m5", teks: "Berbagi bekal dengan teman yang tidak membawa", key: "5", alasan: "Berbagi secara adil." },
          { id: "m6", teks: "Tenang saat teman yang berbeda agama sedang berdoa", key: "1", alasan: "Menghormati kebebasan beribadah." },
        ],
      },
      konsep: [
        "Nilai setiap sila dapat ditemukan dalam perilaku sehari-hari.",
        "Satu perilaku bisa mencerminkan lebih dari satu sila, tetapi biasanya ada sila yang paling menonjol.",
        "Menjalankan hak dan kewajiban secara seimbang adalah wujud sila ke-5.",
      ],
      kesimpulanModel: "Nilai Pancasila tidak hanya ada pada lambang, tetapi tampak dalam perilaku sehari-hari: berdoa dan menghormati ibadah orang lain (sila 1), menolong sesama (sila 2), rukun dengan teman yang berbeda (sila 3), bermusyawarah (sila 4), serta berbagi dan adil (sila 5).",
      inquiry: "rumah",
    },
  ];

  // ---------- Penyelidikan Inquiry ----------
  const HAK_KEWAJIBAN = [
    { value: "hak", label: "Hak" },
    { value: "kewajiban", label: "Kewajiban" },
  ];

  const INVESTIGATIONS = [
    {
      id: "rumah",
      lencana: "Peneliti Rumah",
      ikon: "🏠",
      tujuan: ["Peserta didik dapat merumuskan masalah dan hipotesis tentang hak dan kewajiban anak di rumah.", "Peserta didik dapat mengumpulkan data melalui wawancara dan pengamatan di rumah.", "Peserta didik dapat membedakan hak dan kewajiban anak serta menyimpulkan pentingnya keseimbangan keduanya."],
      pemahaman: "Hak anak di rumah diimbangi kewajiban agar keluarga adil dan rukun.",
      cek: [
        { id: "c1", soal: "Yang merupakan hak anak di rumah adalah …", opsi: ["Mencuci piring sendiri", "Mendapat kasih sayang orang tua", "Merapikan kamar", "Menaati nasihat orang tua"], answer: 1 },
        { id: "c2", soal: "Sikap yang menyeimbangkan hak dan kewajiban adalah …", opsi: ["Menonton TV dulu, PR nanti saja", "Mengerjakan PR dan merapikan kamar, lalu menonton TV", "Menyuruh kakak mengerjakan semua tugas", "Tidak pernah menonton TV"], answer: 1 },
        { id: "c3", soal: "Jika anak hanya menuntut hak tanpa menjalankan kewajiban, akibatnya …", opsi: ["Keluarga makin rukun", "Anggota keluarga lain dirugikan dan muncul pertengkaran", "Tidak ada akibat", "Anak menjadi lebih rajin"], answer: 1 },
      ],
      judul: "Remote TV dan Kamar yang Berantakan",
      lingkungan: "Rumah",
      fase: "Fase B (Kelas 3–4)",
      sila: [2, 5],
      ringkas: "Rafi ingin menonton TV, tetapi tugas di rumah sering terbengkalai. Bagaimana hak dan kewajiban anak di rumah?",
      fenomena: [
        "Setiap sore Rafi (kelas 4) menonton TV hingga malam. Ia berkata, \"Aku kan berhak bermain dan istirahat!\"",
        "Namun kamarnya berantakan, piring bekas makannya ditinggal di meja, dan PR-nya belum dikerjakan. Ibu sering menegur, sementara kakaknya, Laila, merasa harus membereskan semuanya sendirian.",
        "Suatu hari Rafi dan Laila bertengkar. Ayah lalu mengajak keluarga duduk bersama membicarakan apa saja hak dan kewajiban setiap anggota keluarga.",
      ],
      pemantik: ["Apa saja hak Rafi di rumah?", "Apa saja kewajiban Rafi?", "Apa yang terjadi jika hak dituntut tetapi kewajiban dilupakan?"],
      rumusanOpsi: [
        { id: "a", teks: "Bagaimana cara anak menjalankan hak dan kewajibannya di rumah secara seimbang?", kategori: "baik", umpanBalik: "Tepat. Pertanyaan terbuka, dapat diselidiki, dan langsung menyasar inti fenomena: keseimbangan hak dan kewajiban." },
        { id: "b", teks: "Berapa jam Rafi menonton TV setiap hari?", kategori: "kurang", umpanBalik: "Bisa diselidiki, tetapi terlalu sempit. Jawabannya hanya angka dan belum menyentuh soal hak dan kewajiban." },
        { id: "c", teks: "Apakah Rafi anak yang nakal?", kategori: "tidak", umpanBalik: "Kurang tepat. Pertanyaan ini menghakimi orang, bukan menyelidiki masalah." },
      ],
      sumber: [
        { id: "d1", jenis: "Wawancara", judul: "Wawancara dengan Ibu", isi: "\"Rafi boleh menonton TV setelah PR selesai dan kamar rapi. Kami sayang Rafi, karena itu ia juga perlu belajar bertanggung jawab.\"" },
        { id: "d2", jenis: "Observasi", judul: "Catatan harian Laila", isi: "Senin–Jumat: Laila mencuci piring 5 kali, Rafi 0 kali. Laila merasa tidak adil." },
        { id: "d3", jenis: "Dokumen", judul: "Buku Pendidikan Pancasila", isi: "Hak adalah sesuatu yang patut kita terima. Kewajiban adalah sesuatu yang harus kita lakukan. Hak dan kewajiban harus dijalankan seimbang." },
      ],
      klasifikasi: [
        { id: "k1", teks: "Mendapat kasih sayang dari orang tua", key: "hak" },
        { id: "k2", teks: "Membereskan tempat tidur sendiri", key: "kewajiban" },
        { id: "k3", teks: "Mendapat waktu bermain dan istirahat", key: "hak" },
        { id: "k4", teks: "Menghormati dan menaati nasihat orang tua", key: "kewajiban" },
        { id: "k5", teks: "Mendapat makanan yang bergizi", key: "hak" },
        { id: "k6", teks: "Membantu pekerjaan rumah sesuai kemampuan", key: "kewajiban" },
      ],
      kesimpulanModel: "Di rumah, anak berhak mendapat kasih sayang, makanan, serta waktu bermain dan istirahat. Anak juga wajib membantu pekerjaan rumah, merapikan barang sendiri, belajar, dan menaati nasihat orang tua. Hak dan kewajiban harus seimbang: kewajiban dikerjakan dahulu, baru hak dinikmati, agar keluarga adil dan rukun.",
      aksi: "Membuat jadwal tugas rumah bersama keluarga dan menjalankannya selama satu minggu.",
    },
    {
      id: "sekolah",
      lencana: "Peneliti Sekolah",
      ikon: "🏫",
      tujuan: ["Peserta didik dapat merumuskan masalah dan hipotesis tentang hak dan kewajiban siswa di sekolah.", "Peserta didik dapat mengumpulkan data dari tata tertib, catatan, dan wawancara.", "Peserta didik dapat menyimpulkan akibat kewajiban yang dilalaikan terhadap hak orang lain."],
      pemahaman: "Kewajiban yang dilalaikan satu orang dapat mengurangi hak banyak orang.",
      cek: [
        { id: "c1", soal: "Kewajiban setelah meminjam buku perpustakaan adalah …", opsi: ["Menyimpan buku selamanya", "Mengembalikan tepat waktu dan menjaga keutuhannya", "Meminjamkannya ke teman lain", "Mencoret bagian yang disukai"], answer: 1 },
        { id: "c2", soal: "Siswa yang terlambat mengembalikan buku merugikan …", opsi: ["Hanya dirinya sendiri", "Hak siswa lain untuk meminjam", "Tidak ada yang dirugikan", "Pustakawan saja"], answer: 1 },
        { id: "c3", soal: "Contoh hak siswa di sekolah adalah …", opsi: ["Mematuhi tata tertib", "Menyampaikan pendapat dalam diskusi", "Menjaga kebersihan", "Mengerjakan tugas"], answer: 1 },
      ],
      judul: "Buku Perpustakaan yang Hilang",
      lingkungan: "Sekolah",
      fase: "Fase B (Kelas 3–4)",
      sila: [2, 4, 5],
      ringkas: "Banyak buku perpustakaan terlambat dikembalikan dan rusak sehingga siswa lain tidak bisa meminjam.",
      fenomena: [
        "Perpustakaan SD Harapan punya buku cerita rakyat yang sangat disukai. Namun bulan ini 12 buku belum dikembalikan, dan beberapa yang kembali sobek atau tercoret.",
        "Dewi kecewa karena sudah dua minggu menunggu buku \"Malin Kundang\". \"Semua siswa kan berhak meminjam buku,\" katanya.",
        "Bu Pustakawan berencana menutup peminjaman untuk dibawa pulang. Beberapa siswa protes karena merasa haknya dikurangi.",
      ],
      pemantik: ["Apa hak siswa terhadap perpustakaan?", "Apa kewajiban siswa setelah meminjam buku?", "Mengapa satu orang lalai bisa merugikan banyak orang?"],
      rumusanOpsi: [
        { id: "a", teks: "Siapa yang menyobek buku perpustakaan?", kategori: "tidak", umpanBalik: "Kurang tepat. Pertanyaan ini mencari pelaku, bukan menyelidiki hubungan hak dan kewajiban siswa." },
        { id: "b", teks: "Bagaimana hubungan antara hak meminjam buku dan kewajiban merawat serta mengembalikannya tepat waktu?", kategori: "baik", umpanBalik: "Tepat. Pertanyaan ini dapat diselidiki dan menghubungkan hak dengan kewajiban." },
        { id: "c", teks: "Apakah perpustakaan perlu ditutup?", kategori: "kurang", umpanBalik: "Jawabannya hanya ya/tidak dan belum menyelidiki penyebab masalahnya." },
      ],
      sumber: [
        { id: "d1", jenis: "Dokumen", judul: "Tata tertib perpustakaan", isi: "Buku dipinjam paling lama 7 hari. Peminjam wajib menjaga buku tetap bersih dan utuh." },
        { id: "d2", jenis: "Observasi", judul: "Buku catatan peminjaman", isi: "30 peminjaman bulan ini: 18 dikembalikan tepat waktu, 12 terlambat lebih dari 7 hari." },
        { id: "d3", jenis: "Wawancara", judul: "Wawancara dengan Dewi", isi: "\"Aku selalu mengembalikan buku tepat waktu, tapi aku tidak kebagian buku karena teman lain terlambat.\"" },
      ],
      klasifikasi: [
        { id: "k1", teks: "Meminjam buku di perpustakaan", key: "hak" },
        { id: "k2", teks: "Mengembalikan buku tepat waktu", key: "kewajiban" },
        { id: "k3", teks: "Mendapat pelajaran dari guru", key: "hak" },
        { id: "k4", teks: "Menjaga kebersihan dan keutuhan fasilitas sekolah", key: "kewajiban" },
        { id: "k5", teks: "Menyampaikan pendapat dalam diskusi kelas", key: "hak" },
        { id: "k6", teks: "Mematuhi tata tertib sekolah", key: "kewajiban" },
      ],
      kesimpulanModel: "Setiap siswa berhak meminjam buku dan memakai fasilitas sekolah, tetapi juga wajib merawat dan mengembalikannya tepat waktu sesuai tata tertib. Jika kewajiban dilalaikan, hak siswa lain ikut terganggu. Karena itu hak dan kewajiban di sekolah harus dijalankan seimbang demi keadilan bersama.",
      aksi: "Bermusyawarah membuat kesepakatan kelas tentang peminjaman buku dan menjadi petugas pengingat pengembalian.",
    },
    {
      id: "masyarakat",
      lencana: "Peneliti Masyarakat",
      ikon: "🏞️",
      tujuan: ["Peserta didik dapat merumuskan masalah dan hipotesis tentang hak dan kewajiban warga terhadap fasilitas umum.", "Peserta didik dapat mengumpulkan data melalui pengamatan dan wawancara di lingkungan.", "Peserta didik dapat merencanakan aksi gotong royong menjaga fasilitas umum."],
      pemahaman: "Fasilitas umum adalah milik bersama sehingga dinikmati dan dijaga bersama.",
      cek: [
        { id: "c1", soal: "Ikut kerja bakti membersihkan taman merupakan …", opsi: ["Hak warga", "Kewajiban warga", "Larangan", "Hukuman"], answer: 1 },
        { id: "c2", soal: "Ikut kerja bakti bersama warga adalah wujud …", opsi: ["Gotong royong", "Persaingan", "Kebebasan pribadi", "Hukuman"], answer: 0 },
        { id: "c3", soal: "Memakai ayunan secara bergantian termasuk …", opsi: ["Hak", "Kewajiban", "Hadiah", "Larangan"], answer: 1 },
      ],
      judul: "Taman Bermain RT yang Kotor",
      lingkungan: "Masyarakat",
      fase: "Fase B–C (Kelas 4–5)",
      sila: [3, 5],
      ringkas: "Taman bermain dipakai semua warga, tetapi kerja bakti selalu sepi dan sampah menumpuk.",
      fenomena: [
        "Di RT 05 ada taman bermain yang ramai dipakai anak-anak setiap sore. Namun sampah plastik berserakan dan ayunan mulai rusak.",
        "Setiap Minggu pagi Pak RT mengumumkan kerja bakti, tetapi hanya sedikit warga yang datang. Sebagian berkata, \"Taman kan milik umum, biar petugas saja yang membersihkan.\"",
        "Putri dan teman-temannya ingin tetap bermain di taman yang bersih. Mereka bertanya-tanya, siapa sebenarnya yang bertanggung jawab?",
      ],
      pemantik: ["Apa hak warga atas taman umum?", "Apa kewajiban warga terhadap fasilitas umum?", "Bagaimana anak-anak dapat ikut berperan?"],
      rumusanOpsi: [
        { id: "a", teks: "Apakah taman itu bagus?", kategori: "tidak", umpanBalik: "Kurang tepat. Pertanyaan ini terlalu umum dan tidak mengarah pada penyelidikan hak dan kewajiban." },
        { id: "b", teks: "Berapa banyak sampah di taman?", kategori: "kurang", umpanBalik: "Data jumlah sampah berguna, tetapi belum menjawab siapa yang berhak dan berkewajiban." },
        { id: "c", teks: "Bagaimana hak dan kewajiban warga, termasuk anak-anak, dalam memakai dan merawat taman umum?", kategori: "baik", umpanBalik: "Tepat. Pertanyaan ini terbuka, dapat diselidiki, dan melibatkan peran semua warga." },
      ],
      sumber: [
        { id: "d1", jenis: "Observasi", judul: "Pengamatan taman hari Sabtu", isi: "Ditemukan 3 kantong sampah plastik, 1 ayunan rusak, dan 25 anak bermain pada sore hari." },
        { id: "d2", jenis: "Wawancara", judul: "Wawancara dengan Pak RT", isi: "\"Taman ini milik bersama. Semua warga boleh memakai, dan semua warga juga ikut menjaganya. Kerja bakti adalah bentuk gotong royong.\"" },
        { id: "d3", jenis: "Dokumen", judul: "Papan aturan taman", isi: "Buang sampah pada tempatnya. Jaga fasilitas. Gunakan bergantian." },
      ],
      klasifikasi: [
        { id: "k1", teks: "Bermain di taman umum", key: "hak" },
        { id: "k2", teks: "Membuang sampah pada tempatnya", key: "kewajiban" },
        { id: "k3", teks: "Mendapat lingkungan yang aman dan bersih", key: "hak" },
        { id: "k4", teks: "Ikut kerja bakti membersihkan lingkungan", key: "kewajiban" },
        { id: "k5", teks: "Memakai ayunan secara bergantian", key: "kewajiban" },
        { id: "k6", teks: "Beribadah sesuai agama dan kepercayaan", key: "hak" },
      ],
      kesimpulanModel: "Semua warga, termasuk anak-anak, berhak memakai taman dan menikmati lingkungan yang bersih dan aman. Warga juga wajib menjaga kebersihan, merawat fasilitas, memakainya bergantian, dan ikut kerja bakti. Gotong royong menjaga fasilitas umum mencerminkan sila ke-3 dan ke-5.",
      aksi: "Mengajak teman-teman membuat poster ajakan menjaga taman dan ikut kerja bakti Minggu pagi.",
    },
  ];

  const DATA_SOURCES = ["Wawancara", "Observasi", "Dokumen", "Pengalaman sendiri"];
  const DATA_TYPES = [
    { value: "hak", label: "Hak" },
    { value: "kewajiban", label: "Kewajiban" },
    { value: "keduanya", label: "Hak & kewajiban" },
  ];

  const QUIZ = [
    { id: "q1", level: "LOTS", ranah: "C1", soal: "Urutan sintaks Discovery Learning yang tepat adalah …", opsi: ["Stimulasi → identifikasi masalah → pengumpulan data → pengolahan data → pembuktian → generalisasi", "Orientasi → merumuskan masalah → hipotesis → mengumpulkan data → menguji hipotesis → kesimpulan", "Pengumpulan data → stimulasi → generalisasi → pembuktian → pengolahan data → identifikasi masalah", "Stimulasi → generalisasi → identifikasi masalah → pembuktian → pengumpulan data → pengolahan data"], answer: 0, bahas: "Enam sintaks Discovery (Syah) diawali stimulasi dan diakhiri generalisasi. Opsi kedua adalah sintaks Inquiry (Sanjaya)." },
    { id: "q2", level: "LOTS", ranah: "C1", soal: "Tahap ketiga dalam sintaks Inquiry Learning adalah …", opsi: ["Orientasi", "Merumuskan hipotesis", "Mengumpulkan data", "Merumuskan kesimpulan"], answer: 1, bahas: "Inquiry: orientasi → merumuskan masalah → merumuskan hipotesis → mengumpulkan data → menguji hipotesis → merumuskan kesimpulan." },
    { id: "q3", level: "LOTS", ranah: "C2", soal: "Perbedaan utama Discovery dan Inquiry Learning adalah …", opsi: ["Discovery tidak memerlukan data", "Inquiry tidak memiliki tahap kesimpulan", "Discovery menekankan penemuan konsep yang dirancang guru, sedangkan Inquiry menekankan penyelidikan pertanyaan dan pengujian hipotesis", "Discovery hanya untuk kelas tinggi"], answer: 2, bahas: "Keduanya berpusat pada siswa; Discovery mengarahkan siswa menemukan konsep tertentu, Inquiry menekankan proses ilmiah menyelidiki pertanyaan." },
    { id: "q4", level: "MOTS", ranah: "C3", soal: "Pada tahap stimulasi Discovery, guru sebaiknya …", opsi: ["Langsung menjelaskan arti semua simbol", "Menyajikan gambar atau peristiwa yang memancing rasa ingin tahu tanpa memberi jawaban", "Memberikan tes tertulis", "Meminta siswa menghafal sila"], answer: 1, bahas: "Stimulasi memancing pertanyaan; konsep ditemukan sendiri oleh siswa pada tahap berikutnya." },
    { id: "q5", level: "LOTS", ranah: "C1", soal: "Simbol rantai pada perisai Garuda melambangkan sila ke- …", opsi: ["1", "2", "3", "4"], answer: 1, bahas: "Rantai (mata rantai bulat dan persegi yang saling mengait) melambangkan sila ke-2, Kemanusiaan yang Adil dan Beradab." },
    { id: "q6", level: "LOTS", ranah: "C1", soal: "Jumlah bulu sayap Garuda Pancasila pada setiap sisi adalah …", opsi: ["8", "17", "19", "45"], answer: 1, bahas: "17 helai bulu sayap melambangkan tanggal 17 pada 17 Agustus 1945." },
    { id: "q7", level: "LOTS", ranah: "C2", soal: "Semboyan pada pita yang dicengkeram Garuda berarti …", opsi: ["Bersatu kita teguh", "Berbeda-beda tetapi tetap satu", "Merdeka atau mati", "Gotong royong"], answer: 1, bahas: "Bhinneka Tunggal Ika berarti berbeda-beda tetapi tetap satu jua." },
    { id: "q8", level: "HOTS", ranah: "C4", soal: "Contoh hipotesis yang baik untuk penyelidikan hak dan kewajiban di sekolah adalah …", opsi: ["Perpustakaan itu bagus.", "Jika siswa mengembalikan buku tepat waktu, maka semua siswa dapat menikmati haknya meminjam buku.", "Siapa yang menyobek buku?", "Saya suka membaca."], answer: 1, bahas: "Hipotesis adalah jawaban sementara yang dapat diuji dengan data, sering berbentuk hubungan sebab-akibat." },
    { id: "q9", level: "LOTS", ranah: "C2", soal: "Yang termasuk kewajiban anak di rumah adalah …", opsi: ["Mendapat kasih sayang", "Mendapat makanan bergizi", "Membantu pekerjaan rumah sesuai kemampuan", "Mendapat waktu bermain"], answer: 2, bahas: "Kewajiban adalah sesuatu yang harus dilakukan; tiga opsi lainnya adalah hak." },
    { id: "q10", level: "MOTS", ranah: "C3", soal: "Bermain di taman umum adalah hak warga. Kewajiban yang menyertainya adalah …", opsi: ["Memakai taman sepanjang hari sendirian", "Menjaga kebersihan dan memakai fasilitas secara bergantian", "Melarang anak lain bermain", "Menunggu petugas membersihkan"], answer: 1, bahas: "Hak memakai fasilitas umum diimbangi kewajiban menjaga dan berbagi agar adil bagi semua." },
    { id: "q11", level: "LOTS", ranah: "C2", soal: "Pada tahap pembuktian (verification) Discovery, siswa …", opsi: ["Membandingkan dugaan awal dengan hasil pengolahan data", "Membaca stimulus pertama kali", "Menghafal kesimpulan guru", "Membagi kelompok"], answer: 0, bahas: "Pembuktian memeriksa apakah dugaan sementara terbukti, sebagian, atau tidak terbukti oleh data." },
    { id: "q12", level: "HOTS", ranah: "C4", soal: "Data yang paling tepat untuk menguji hipotesis tentang ketepatan pengembalian buku perpustakaan adalah …", opsi: ["Pendapat satu orang tanpa bukti", "Buku catatan peminjaman dan wawancara pustakawan", "Gambar sampul buku", "Jumlah rak di perpustakaan"], answer: 1, bahas: "Data harus relevan dengan hipotesis; catatan peminjaman dan wawancara memberi bukti langsung." },
    { id: "q13", level: "LOTS", ranah: "C2", soal: "Menjalankan hak dan kewajiban secara seimbang paling sesuai dengan sila ke- …", opsi: ["1", "3", "4", "5"], answer: 3, bahas: "Sila ke-5 (Keadilan Sosial) menekankan keseimbangan hak dan kewajiban." },
    { id: "q14", level: "LOTS", ranah: "C2", soal: "Peran guru yang tepat dalam Inquiry Learning adalah …", opsi: ["Memberi jawaban sebelum siswa bertanya", "Fasilitator yang membimbing siswa menyelidiki dan menyimpulkan berdasarkan bukti", "Hanya menilai hasil akhir", "Membacakan buku dari awal sampai akhir"], answer: 1, bahas: "Dalam inkuiri guru memfasilitasi; siswa membangun pengetahuan melalui penyelidikan." },
    { id: "q15", level: "HOTS", ranah: "C4", soal: "Rumusan masalah yang baik untuk Inquiry Learning di SD adalah …", opsi: ["Tertutup dengan jawaban ya/tidak", "Menghakimi seseorang", "Berbentuk pertanyaan terbuka yang dapat diselidiki dengan data di sekitar siswa", "Tidak berhubungan dengan kehidupan siswa"], answer: 2, bahas: "Rumusan masalah inkuiri bersifat terbuka, jelas, dan dapat dijawab melalui pengumpulan data." },
    { id: "q16", level: "LOTS", ranah: "C1", soal: "Simbol kepala banteng melambangkan sila ke- …", opsi: ["1", "3", "4", "5"], answer: 2, bahas: "Kepala banteng melambangkan sila ke-4 karena banteng adalah hewan yang suka berkumpul, seperti orang bermusyawarah." },
    { id: "q17", level: "LOTS", ranah: "C1", soal: "Bulu pada leher Garuda Pancasila berjumlah …", opsi: ["17", "19", "45", "8"], answer: 2, bahas: "45 helai bulu leher melambangkan angka 45 pada tahun 1945." },
    { id: "q18", level: "LOTS", ranah: "C2", soal: "Garis hitam tebal di tengah perisai Garuda melambangkan …", opsi: ["Garis khatulistiwa", "Sungai terpanjang", "Batas provinsi", "Jalan raya"], answer: 0, bahas: "Wilayah Indonesia dilalui garis khatulistiwa." },
    { id: "q19", level: "MOTS", ranah: "C3", soal: "Langkah guru yang sesuai dengan tahap pengumpulan data Discovery pada materi lambang Garuda adalah …", opsi: ["Membagikan kartu petunjuk tentang jumlah bulu dan peristiwa proklamasi", "Langsung menyebutkan arti setiap bulu", "Memberikan nilai akhir", "Meminta siswa menghafal teks Pancasila"], answer: 0, bahas: "Pada pengumpulan data guru menyediakan sumber/petunjuk; maknanya tetap ditemukan siswa." },
    { id: "q20", level: "HOTS", ranah: "C4", soal: "Siswa menduga “jumlah bulu Garuda acak”. Setelah menghitung 17-8-19-45 dan membaca tanggal proklamasi, sikap yang paling tepat pada tahap pembuktian adalah …", opsi: ["Mempertahankan dugaan karena sudah ditulis", "Merevisi dugaan karena data menunjukkan pola tanggal proklamasi", "Menghapus data yang tidak sesuai dugaan", "Menunggu guru memberi jawaban"], answer: 1, bahas: "Pembuktian menuntut kejujuran terhadap data: dugaan direvisi jika data menunjukkan hal lain." },
    { id: "q21", level: "HOTS", ranah: "C4", soal: "Rafi menuntut waktu menonton TV tetapi tidak membereskan kamar. Analisis yang paling tepat adalah …", opsi: ["Rafi menjalankan kewajiban tanpa menuntut hak", "Rafi menuntut hak tetapi melalaikan kewajiban sehingga tidak seimbang", "Rafi tidak memiliki hak apa pun", "Menonton TV adalah kewajiban anak"], answer: 1, bahas: "Hak (bermain/istirahat) harus diimbangi kewajiban (merapikan kamar, belajar)." },
    { id: "q22", level: "HOTS", ranah: "C5", soal: "Data: 18 dari 30 buku dikembalikan tepat waktu. Hipotesis: “Sebagian besar siswa terlambat mengembalikan buku.” Keputusan yang tepat adalah …", opsi: ["Hipotesis diterima karena ada yang terlambat", "Hipotesis ditolak karena sebagian besar (18 dari 30) tepat waktu", "Hipotesis tidak dapat diuji", "Hipotesis diterima karena perpustakaan akan ditutup"], answer: 1, bahas: "Yang terlambat hanya 12 dari 30 (40%), jadi bukan sebagian besar. Keputusan harus mengikuti data." },
    { id: "q23", level: "LOTS", ranah: "C2", soal: "Contoh hak siswa di sekolah adalah …", opsi: ["Mendapat pelajaran dari guru", "Mematuhi tata tertib", "Menjaga kebersihan kelas", "Mengerjakan PR"], answer: 0, bahas: "Mendapat pelajaran adalah hak; tiga lainnya kewajiban." },
    { id: "q24", level: "HOTS", ranah: "C6", soal: "Guru merancang pembelajaran terpadu tentang lambang negara serta hak dan kewajiban. Urutan yang paling logis adalah …", opsi: ["Inquiry hak-kewajiban → Discovery simbol → tes", "Discovery makna simbol dan nilai sila → Inquiry penerapan nilai dalam hak dan kewajiban → aksi nyata", "Tes → ceramah → Discovery", "Ceramah tentang simbol saja"], answer: 1, bahas: "Konsep ditemukan lebih dulu (Discovery), lalu dipakai untuk menyelidiki penerapannya (Inquiry) dan ditindaklanjuti dengan aksi." },
    { id: "q25", level: "HOTS", ranah: "C4", soal: "Manakah yang BUKAN ciri Discovery Learning?", opsi: ["Konsep ditemukan oleh siswa", "Materi disajikan dalam bentuk final oleh guru", "Ada tahap pembuktian dugaan", "Diakhiri generalisasi"], answer: 1, bahas: "Discovery justru menyajikan materi tidak dalam bentuk final." },
    { id: "q26", level: "LOTS", ranah: "C2", soal: "Hasil tanya jawab dengan ibu tentang tugas di rumah termasuk sumber data …", opsi: ["Wawancara", "Observasi", "Dokumen", "Eksperimen"], answer: 0, bahas: "Tanya jawab langsung dengan narasumber disebut wawancara." },
    { id: "q27", level: "MOTS", ranah: "C3", soal: "Perilaku “memilih ketua kelas melalui musyawarah” paling sesuai dengan simbol …", opsi: ["Bintang", "Rantai", "Kepala banteng", "Padi dan kapas"], answer: 2, bahas: "Musyawarah adalah nilai sila ke-4 yang dilambangkan kepala banteng." },
    { id: "q28", level: "HOTS", ranah: "C5", soal: "Seorang siswa menyimpulkan “Hak lebih penting daripada kewajiban.” Tanggapan yang paling tepat berdasarkan data penyelidikan adalah …", opsi: ["Setuju karena hak adalah milik kita", "Kurang tepat; data menunjukkan hak orang lain terganggu bila kewajiban dilalaikan, jadi keduanya harus seimbang", "Setuju karena kewajiban tidak penting", "Tidak perlu ditanggapi"], answer: 1, bahas: "Kesimpulan harus didukung data; temuan penyelidikan menunjukkan pentingnya keseimbangan." },
    { id: "q29", level: "LOTS", ranah: "C1", soal: "Semboyan Bhinneka Tunggal Ika tertulis pada …", opsi: ["Perisai", "Pita yang dicengkeram Garuda", "Sayap Garuda", "Ekor Garuda"], answer: 1, bahas: "Semboyan ditulis pada pita yang dicengkeram kaki Garuda." },
    { id: "q30", level: "HOTS", ranah: "C5", soal: "Rumusan masalah yang paling baik untuk penyelidikan tentang antrean di kantin sekolah adalah …", opsi: ["Siapa yang suka menyerobot?", "Apakah kantin ramai?", "Bagaimana hak membeli dan kewajiban mengantre dijalankan siswa di kantin agar adil?", "Berapa harga makanan di kantin?"], answer: 2, bahas: "Rumusan yang baik terbuka, dapat diselidiki, dan menyasar hubungan hak–kewajiban." },
  ];
  const QUIZ_KKM = 75;
  // Komposisi soal per percobaan (diambil acak dari bank menurut level).
  const QUIZ_PLAN = { LOTS: 8, MOTS: 2, HOTS: 5 };
  const QUIZ_LEVELS = { LOTS: "LOTS (C1–C2)", MOTS: "MOTS (C3)", HOTS: "HOTS (C4–C6)" };

  const LEVELS = ["Tidak terlihat", "Sangat terbatas", "Berkembang", "Baik", "Sangat baik"];
  const mk = (id, judul, fokus, weight, d) => ({ id, judul, fokus, weight, levels: d.map((descriptor, score) => ({ score, label: LEVELS[score], descriptor })) });

  const RUBRIC_DISC = [
    mk("d1", "Pengamatan & pertanyaan", "Mengamati stimulus secara cermat dan mengajukan pertanyaan yang relevan.", 1, [
      "Tidak ada pengamatan/pertanyaan.", "Pengamatan dangkal, pertanyaan tidak relevan.", "Pengamatan cukup, pertanyaan relevan tetapi sederhana.", "Pengamatan rinci dengan pertanyaan yang relevan.", "Pengamatan tajam, pertanyaan mendalam dan mengarah ke konsep."]),
    mk("d2", "Dugaan sementara", "Merumuskan dugaan yang masuk akal dan dapat dibuktikan.", 1, [
      "Tidak ada dugaan.", "Dugaan tidak berhubungan dengan stimulus.", "Dugaan berhubungan tetapi belum jelas.", "Dugaan jelas dan dapat dibuktikan.", "Dugaan jelas, logis, dan menunjukkan penalaran awal yang kuat."]),
    mk("d3", "Pengumpulan data", "Menggali sumber/petunjuk dan mencatat informasi penting.", 1, [
      "Tidak mengumpulkan data.", "Data sangat sedikit.", "Sebagian data penting tercatat.", "Data penting tercatat lengkap.", "Data lengkap, tertata, dan dipilah sesuai kebutuhan."]),
    mk("d4", "Pengolahan data & pola", "Mencocokkan/mengelompokkan data dan menemukan pola.", 1.5, [
      "Tidak mengolah data.", "Pengolahan keliru, pola tidak ditemukan.", "Sebagian pengolahan benar setelah banyak percobaan.", "Pengolahan benar dan pola dijelaskan.", "Pengolahan tepat dengan penjelasan pola yang mendalam."]),
    mk("d5", "Pembuktian & revisi", "Membandingkan dugaan dengan data dan merevisinya.", 1, [
      "Tidak ada pembuktian.", "Pembuktian tanpa alasan.", "Pembuktian dengan alasan sederhana.", "Pembuktian berbasis data dengan revisi yang tepat.", "Pembuktian kritis dan revisi meningkatkan mutu penalaran."]),
    mk("d6", "Generalisasi konsep", "Merumuskan konsep dengan kalimat sendiri secara tepat.", 1.5, [
      "Tidak ada kesimpulan.", "Kesimpulan keliru.", "Kesimpulan sebagian tepat.", "Kesimpulan tepat dan lengkap.", "Kesimpulan tepat, lengkap, dan dikaitkan dengan nilai/perilaku."]),
  ];

  const RUBRIC_INQ = [
    mk("i1", "Orientasi & rumusan masalah", "Memahami fenomena dan merumuskan pertanyaan yang dapat diselidiki.", 1, [
      "Tidak merumuskan masalah.", "Rumusan menghakimi/tidak dapat diselidiki.", "Rumusan relevan tetapi sempit.", "Rumusan terbuka dan dapat diselidiki.", "Rumusan tajam, terbuka, dan menyasar inti fenomena."]),
    mk("i2", "Hipotesis", "Jawaban sementara yang logis dan dapat diuji.", 1, [
      "Tidak ada hipotesis.", "Hipotesis tidak berhubungan dengan masalah.", "Hipotesis berhubungan tetapi sulit diuji.", "Hipotesis logis dan dapat diuji.", "Hipotesis logis, spesifik, dan menunjukkan hubungan sebab-akibat."]),
    mk("i3", "Pengumpulan data", "Data dari beberapa sumber yang relevan.", 1.5, [
      "Tidak ada data.", "Data sangat sedikit/tidak relevan.", "Data relevan dari satu sumber.", "Data relevan dari beberapa sumber.", "Data beragam, relevan, dan dicatat sistematis."]),
    mk("i4", "Pengujian hipotesis", "Mengolah data untuk menerima/menolak hipotesis dengan bukti.", 1.5, [
      "Tidak menguji hipotesis.", "Keputusan tanpa bukti.", "Keputusan dengan bukti terbatas.", "Keputusan tepat berbasis data.", "Keputusan tepat dengan argumen bukti yang kuat."]),
    mk("i5", "Kesimpulan", "Kesimpulan menjawab rumusan masalah berdasarkan bukti.", 1, [
      "Tidak ada kesimpulan.", "Kesimpulan tidak menjawab masalah.", "Kesimpulan sebagian menjawab masalah.", "Kesimpulan menjawab masalah berdasarkan bukti.", "Kesimpulan tepat, berbasis bukti, dan menunjukkan perubahan pemahaman."]),
    mk("i6", "Rencana aksi & nilai Pancasila", "Menindaklanjuti temuan dengan aksi yang mencerminkan nilai Pancasila.", 1, [
      "Tidak ada aksi.", "Aksi tidak berhubungan.", "Aksi umum tanpa kaitan nilai.", "Aksi konkret terkait nilai Pancasila.", "Aksi konkret, realistis, dan berdampak pada lingkungan sekitar."]),
  ];

  const FINAL_WEIGHTS = { disc: 0.4, inq: 0.4, kuis: 0.2 };

  const DIMENSIONS = [
    { id: "iman", label: "Beriman, bertakwa kepada Tuhan YME, dan berakhlak mulia" },
    { id: "bineka", label: "Berkebinekaan global" },
    { id: "gotong", label: "Bergotong royong" },
    { id: "mandiri", label: "Mandiri" },
    { id: "kritis", label: "Bernalar kritis" },
    { id: "kreatif", label: "Kreatif" },
  ];

  const ATTITUDE = [
    { id: "s1", dim: "iman", teks: "Saya menghormati teman yang berbeda agama atau keyakinan." },
    { id: "s2", dim: "iman", teks: "Saya jujur mencatat data apa adanya, walaupun berbeda dengan dugaan saya." },
    { id: "s3", dim: "bineka", teks: "Saya menghargai pendapat teman yang berbeda latar belakang budaya." },
    { id: "s4", dim: "bineka", teks: "Saya bangga pada lambang negara dan keberagaman Indonesia." },
    { id: "s5", dim: "gotong", teks: "Saya aktif dalam kerja kelompok sampai tugas selesai." },
    { id: "s6", dim: "gotong", teks: "Saya berbagi temuan dengan anggota kelompok." },
    { id: "s7", dim: "mandiri", teks: "Saya menjalankan kewajiban tanpa harus diingatkan." },
    { id: "s8", dim: "mandiri", teks: "Saya memantau kemajuan belajar saya sendiri." },
    { id: "s9", dim: "kritis", teks: "Saya mencari bukti sebelum menarik kesimpulan." },
    { id: "s10", dim: "kritis", teks: "Saya berani mengubah dugaan saya jika data menunjukkan hal lain." },
    { id: "s11", dim: "kreatif", teks: "Saya mengajukan pertanyaan baru ketika ingin tahu lebih banyak." },
    { id: "s12", dim: "kreatif", teks: "Saya mencoba cara lain untuk mengumpulkan data." },
  ];
  const SCALE = ["Tidak pernah", "Kadang-kadang", "Sering", "Selalu"];
  const PEER_ASPECTS = [
    { id: "kerjasama", label: "Kerja sama" },
    { id: "tanggung", label: "Tanggung jawab" },
    { id: "menghargai", label: "Menghargai pendapat" },
    { id: "kontribusi", label: "Kontribusi temuan" },
  ];

  const REFLECTION = [
    { id: "r1", label: "Apa yang saya pahami tentang Discovery dan Inquiry Learning setelah kegiatan ini?" },
    { id: "r2", label: "Tahap mana yang paling menantang, dan mengapa?" },
    { id: "r3", label: "Bagaimana dugaan/hipotesis awal saya berubah setelah melihat data?" },
    { id: "r4", label: "Konsep apa yang saya temukan sendiri tentang simbol dan lambang negara?" },
    { id: "r5", label: "Apa temuan saya tentang hak dan kewajiban di lingkungan sekitar?" },
    { id: "r6", label: "Bagaimana kontribusi saya dalam kelompok?" },
    { id: "r7", label: "Bagaimana saya akan menerapkan Discovery–Inquiry saat mengajar di SD?" },
    { id: "r8", label: "Apa strategi belajar saya berikutnya?" },
  ];

  const LAMBANG = [
    { bagian: "Burung Garuda", makna: "Melambangkan kekuatan; warna emas melambangkan kejayaan bangsa." },
    { bagian: "17 bulu sayap, 8 bulu ekor, 19 bulu pangkal ekor, 45 bulu leher", makna: "Tanggal proklamasi kemerdekaan, 17 Agustus 1945." },
    { bagian: "Perisai di dada", makna: "Pertahanan bangsa; berisi lima simbol sila Pancasila." },
    { bagian: "Garis hitam tebal di tengah perisai", makna: "Garis khatulistiwa yang melintasi wilayah Indonesia." },
    { bagian: "Pita bertuliskan Bhinneka Tunggal Ika", makna: "Berbeda-beda tetapi tetap satu jua." },
  ];

  const CP = {
    judul: "Capaian Pembelajaran Pendidikan Pancasila (ringkasan)",
    poin: [
      "Fase A (Kelas 1–2): mengenal simbol dan sila Pancasila dalam lambang negara Garuda Pancasila, serta mengenal hak dan kewajiban di rumah dan sekolah.",
      "Fase B (Kelas 3–4): mengaitkan simbol dengan sila Pancasila, serta mengidentifikasi dan menyajikan hasil identifikasi hak dan kewajiban sebagai anggota keluarga dan warga sekolah.",
      "Fase C (Kelas 5–6): menganalisis makna sila dan penerapannya, serta menjalankan hak dan kewajiban sebagai warga masyarakat secara seimbang.",
    ],
    catatan: "Ringkasan disusun untuk keperluan perkuliahan; rujuk dokumen CP resmi terbaru dari Kemendikdasmen sebelum menyusun modul ajar.",
  };


  // ---------- Portal 10 model (tabel rujukan pengguna) ----------
  const MODELS = [
    { no: 1, nama: "Problem-Based Learning (PBL)", cocok: "Melatih berpikir kritis dan pemecahan masalah", contoh: "Konflik kecil di kelas atau lingkungan", tujuan: ["kritis", "masalah"], situs: "prakarsa" },
    { no: 2, nama: "Project-Based Learning (PjBL)", cocok: "Penguatan karakter dan Profil Pelajar Pancasila", contoh: "Proyek gotong royong atau kebersihan sekolah", tujuan: ["karakter", "proyek"], situs: "prakarsa" },
    { no: 3, nama: "Cooperative Learning (Jigsaw, STAD, NHT, TPS)", cocok: "Kerja sama, toleransi, tanggung jawab", contoh: "Keberagaman suku, agama, dan budaya", tujuan: ["kerjasama", "toleransi"], situs: "serasi" },
    { no: 4, nama: "Role Playing (bermain peran)", cocok: "Sikap demokratis dan empati", contoh: "Musyawarah memilih ketua kelas", tujuan: ["demokratis", "empati"], situs: "serasi" },
    { no: 5, nama: "Discovery Learning", cocok: "Pemahaman konsep secara mandiri", contoh: "Simbol sila Pancasila, lambang negara", tujuan: ["konsep"], situs: "jelajah" },
    { no: 6, nama: "Inquiry Learning", cocok: "Rasa ingin tahu dan penyelidikan", contoh: "Hak dan kewajiban di lingkungan sekitar", tujuan: ["ingin-tahu", "penelitian"], situs: "jelajah" },
    { no: 7, nama: "Contextual Teaching and Learning (CTL)", cocok: "Mengaitkan materi dengan kehidupan nyata", contoh: "Aturan di rumah, sekolah, dan masyarakat", tujuan: ["kontekstual"], situs: "nurani" },
    { no: 8, nama: "Value Clarification Technique (VCT)", cocok: "Menanamkan dan menjelaskan nilai moral", contoh: "Kejujuran, disiplin, saling menghargai", tujuan: ["nilai-moral", "karakter"], situs: "nurani" },
    { no: 9, nama: "Group Investigation", cocok: "Kerja kelompok dan penelitian sederhana", contoh: "Budaya dan keberagaman daerah setempat", tujuan: ["kerjasama", "penelitian"], situs: "ragam" },
    { no: 10, nama: "Make a Match / Teams Games Tournament (TGT)", cocok: "Pembelajaran menyenangkan dan penguatan hafalan konsep", contoh: "Pencocokan sila dengan contoh perilaku", tujuan: ["menyenangkan", "hafalan"], situs: "ragam" },
  ];
  const MODEL_GOALS = [
    { id: "kritis", label: "Berpikir kritis" },
    { id: "masalah", label: "Memecahkan masalah" },
    { id: "karakter", label: "Penguatan karakter" },
    { id: "proyek", label: "Menghasilkan produk/aksi" },
    { id: "kerjasama", label: "Kerja sama kelompok" },
    { id: "toleransi", label: "Toleransi" },
    { id: "demokratis", label: "Sikap demokratis" },
    { id: "empati", label: "Empati" },
    { id: "konsep", label: "Memahami konsep mandiri" },
    { id: "ingin-tahu", label: "Rasa ingin tahu" },
    { id: "penelitian", label: "Penelitian sederhana" },
    { id: "kontekstual", label: "Mengaitkan dengan kehidupan nyata" },
    { id: "nilai-moral", label: "Menanamkan nilai moral" },
    { id: "menyenangkan", label: "Pembelajaran menyenangkan" },
    { id: "hafalan", label: "Penguatan hafalan konsep" },
  ];
  // Perbarui `repo`/`web` setiap kali website lain dipublikasikan.
  const SITES = {
    prakarsa: { nama: "PRAKARSA", repo: "https://github.com/khaidir16/web-1-dan-2-prakarsa-pancasila", web: null, status: "Repo tersedia" },
    serasi: { nama: "SERASI", repo: null, web: null, status: "Belum dipublikasikan" },
    jelajah: { nama: "JELAJAH", repo: "https://github.com/khaidir16/web-5-dan-6-jelajah-pancasila", web: "https://khaidir16.github.io/web-5-dan-6-jelajah-pancasila/", status: "Website ini" },
    nurani: { nama: "NURANI", repo: null, web: null, status: "Sedang dibuat" },
    ragam: { nama: "RAGAM", repo: null, web: null, status: "Sedang dibuat" },
  };
  const GARUDA_REF = {
    gambar: "https://id.wikipedia.org/wiki/Garuda_Pancasila",
    uu: "https://pasal.id/peraturan/uu/uu-no-24-tahun-2009",
  };

  root.DATA = {
    SILA,
    DISC_SYNTAX,
    INQ_SYNTAX,
    INTEGRATION_FLOW,
    MISSIONS,
    INVESTIGATIONS,
    HAK_KEWAJIBAN,
    DATA_SOURCES,
    DATA_TYPES,
    QUIZ,
    QUIZ_KKM,
    QUIZ_PLAN,
    QUIZ_LEVELS,
    MODELS,
    MODEL_GOALS,
    SITES,
    GARUDA_REF,
    RUBRIC_DISC,
    RUBRIC_INQ,
    FINAL_WEIGHTS,
    DIMENSIONS,
    ATTITUDE,
    SCALE,
    PEER_ASPECTS,
    REFLECTION,
    LAMBANG,
    CP,
  };
})(typeof self !== "undefined" ? self : this);
