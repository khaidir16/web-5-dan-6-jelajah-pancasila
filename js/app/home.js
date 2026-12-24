/* Halaman Beranda, Materi, dan Pengaturan. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;

  App.profileForm = function (title) {
    const p = App.state.profile;
    return `<form class="card" data-handler="profile" aria-labelledby="profile-title">
      <h2 id="profile-title">${esc(title || "Identitas mahasiswa")}</h2>
      <p class="muted small">Identitas dipakai pada portofolio, LKPD terisi, dan umpan balik dosen.</p>
      <div class="grid grid-2">
        ${App.input("nama", "Nama lengkap", p.nama, { required: true, draft: false, autocomplete: "name" })}
        ${App.input("nim", "NIM", p.nim, { required: true, draft: false })}
        ${App.input("kelas", "Kelas/rombel", p.kelas, { draft: false, placeholder: "mis. PGSD 5A" })}
        ${App.input("prodi", "Program studi", p.prodi, { draft: false })}
      </div>
      <button class="btn" type="submit">Simpan identitas</button>
    </form>`;
  };

  App.forms.profile = function (form, fd) {
    const nama = App.str(fd, "nama");
    const nim = App.str(fd, "nim");
    if (!nama || !nim) return App.toast("Nama dan NIM wajib diisi.", true);
    Object.assign(App.state.profile, { nama, nim, kelas: App.str(fd, "kelas"), prodi: App.str(fd, "prodi") });
    App.save();
    App.toast("Identitas tersimpan.");
    App.render();
  };

  const flowHTML = () => D.INTEGRATION_FLOW.map((f) => `<div class="flow-step"><strong>${esc(f.label)}</strong><span class="small">${esc(f.detail)}</span></div>`).join("");

  const HERO_ART = `<svg viewBox="0 0 320 280" aria-hidden="true" focusable="false">
    <circle cx="165" cy="140" r="122" fill="rgba(255,255,255,0.10)"/>
    <circle cx="165" cy="140" r="92" fill="rgba(255,255,255,0.08)"/>
    <g class="float"><path d="M150 72l17.6 35.7 39.4 5.7-28.5 27.8 6.7 39.2L150 162l-35.2 18.4 6.7-39.2L93 113.4l39.4-5.7z" fill="#f2c94c" stroke="#fde68a" stroke-width="3" stroke-linejoin="round"/></g>
    <g class="float d2"><g class="mag"><circle cx="150" cy="125" r="74" fill="rgba(255,255,255,0.06)" stroke="#fff" stroke-width="14"/>
      <path d="M204 180l58 58" stroke="#fdba74" stroke-width="24" stroke-linecap="round"/></g></g>
    <path class="spark" d="M250 120l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fde68a"/>
    <path class="spark" d="M60 140l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/>
    <path class="spark" d="M200 250l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fdba74"/>
    <path class="spark" d="M120 20l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fde68a"/>
    <g class="float d3"><rect x="222" y="30" width="78" height="50" rx="14" fill="#fff"/><text x="261" y="64" text-anchor="middle" font-size="26" font-weight="800" fill="#c2410c">?</text></g>
    <g class="float"><rect x="14" y="40" width="96" height="46" rx="14" fill="#fff"/><text x="62" y="70" text-anchor="middle" font-size="16" font-weight="800" fill="#0f766e">17·8·45</text></g>
    <g class="float d2"><rect x="18" y="196" width="104" height="50" rx="14" fill="#fff"/><text x="70" y="227" text-anchor="middle" font-size="15" font-weight="800" fill="#c2410c">Hak ⇄ Wajib</text></g>
  </svg>`;

  /** Kegiatan berikutnya: yang sedang berjalan lebih dulu, lalu yang belum dimulai. */
  App.nextActivity = function (s) {
    const all = App.missions(s).map((m) => ({ kind: "disc", item: m, href: "#/penemuan/" + encodeURIComponent(m.id), st: s.disc[m.id] }))
      .concat(App.investigations(s).map((i) => ({ kind: "inq", item: i, href: "#/penyelidikan/" + encodeURIComponent(i.id), st: s.inq[i.id] })));
    const n = (x) => C.countDone(App.stagesDone(x.st), 6);
    return all.find((x) => x.st && Object.keys(x.st).length && n(x) < 6) || all.find((x) => n(x) === 0) || null;
  };

  const feature = (href, ikon, tone, t, d) =>
    `<a class="card card-link feature" href="${href}"><span class="icon-badge ${tone}" aria-hidden="true">${ikon}</span><span><h3>${t}</h3><p class="muted small">${esc(d)}</p></span><span class="go" aria-hidden="true">→</span></a>`;

  App.pages.beranda = function () {
    const s = App.summary(App.state);
    const p = App.state.profile;
    const next = App.nextActivity(App.state);
    const badges = App.badges(App.state);
    const earned = badges.filter((b) => b.ok).length;
    const initial = esc((p.nama || "?").trim().charAt(0).toUpperCase());
    const nextHTML = next
      ? `<a class="continue" href="${next.href}"><span class="ic" aria-hidden="true">${esc(next.item.ikon || (next.kind === "disc" ? "🔎" : "🧪"))}</span><span><span class="small muted">${next.st && Object.keys(next.st).length ? "Lanjutkan" : "Mulai"} ${next.kind === "disc" ? "misi penemuan" : "penyelidikan"}</span><br><strong>${esc(next.item.judul)}</strong> · ${C.countDone(App.stagesDone(next.st), 6)}/6 tahap</span><span class="go" aria-hidden="true">→</span></a>`
      : `<a class="continue" href="#/refleksi"><span class="ic" aria-hidden="true">🎉</span><span><strong>Semua kegiatan tuntas!</strong><br><span class="small muted">Lengkapi refleksi dan kuis.</span></span></a>`;
    return `
      <section class="hero"><span class="hero-blob b1" aria-hidden="true"></span><span class="hero-blob b2" aria-hidden="true"></span><span class="hero-blob b3" aria-hidden="true"></span>
        <div>
          <span class="eyebrow">🇮🇩 Pendidikan Pancasila SD · Model Terpadu</span>
          <h1>Jelajahi, temukan, dan <em>selidiki</em> nilai Pancasila</h1>
          <p>Temukan sendiri makna <strong>simbol sila dan lambang negara</strong> lewat <strong>Discovery Learning</strong>,
          lalu selidiki <strong>hak dan kewajiban di sekitarmu</strong> lewat <strong>Inquiry Learning</strong>.</p>
          <div class="row">
            <a class="btn btn-secondary" href="#/penemuan">🔎 Mulai misi penemuan</a>
            <a class="btn btn-ghost" href="#/materi">Pelajari materi</a>
          </div>
          <div class="hero-stats"><span><strong>${App.missions().length}</strong>misi</span><span><strong>${App.investigations().length}</strong>penyelidikan</span><span><strong>${D.QUIZ.length}</strong>soal</span><span><strong>${badges.length}</strong>lencana</span></div>
        </div>
        <div class="hero-art">${HERO_ART}</div>
      </section>
      ${p.nama && p.nim
        ? `<section class="card welcome" aria-label="Sambutan"><div class="who"><span class="avatar" aria-hidden="true">${initial}</span><div><p class="small muted" style="margin:0">Selamat datang, <strong>${esc(p.nama)}</strong> (${esc(p.nim)}).</p><p style="margin:0;font-weight:800;font-size:1.1rem">Siap menjelajah hari ini? <span class="wave" aria-hidden="true">👋</span></p><a class="small" href="#/pengaturan">Ubah identitas</a></div></div>${nextHTML}</section>`
        : App.profileForm("Mulai dengan mengisi identitas")}
      <section class="stack" aria-labelledby="alur-title" style="margin-top:32px">
        <h2 id="alur-title" class="section-title">Alur pembelajaran terpadu</h2>
        <div class="flow">${flowHTML()}</div>
      </section>
      <section class="stack" aria-labelledby="progres-title" style="margin-top:32px">
        <h2 id="progres-title" class="section-title">Progres Anda</h2>
        <div class="grid grid-3">
          <div class="card ring-card">${App.ring(s.discDone, s.discTotal, "Progres Discovery")}<div><p class="muted small" style="margin:0">Tahap Discovery selesai</p><p class="stat" style="margin:0">${s.discDone}/${s.discTotal}</p><p class="small muted" style="margin:0">${s.missionsComplete} misi tuntas</p></div></div>
          <div class="card ring-card">${App.ring(s.inqDone, s.inqTotal, "Progres Inquiry", "inq")}<div><p class="muted small" style="margin:0">Tahap Inquiry selesai</p><p class="stat" style="margin:0;color:var(--inq)">${s.inqDone}/${s.inqTotal}</p><p class="small muted" style="margin:0">${s.invComplete} penyelidikan tuntas</p></div></div>
          <div class="card ring-card">${App.ring(s.quizBest === null ? 0 : s.quizBest, 100, "Kuis terbaik", "gold")}<div><p class="muted small" style="margin:0">Kuis terbaik</p><p class="stat" style="margin:0;color:var(--gold)">${s.quizBest === null ? "–" : s.quizBest}</p><p class="small muted" style="margin:0">${s.quizCount} percobaan · KKM ${D.QUIZ_KKM}</p></div></div>
          <div class="card ring-card">${App.ring(s.refFilled, D.REFLECTION.length, "Refleksi", "info")}<div><p class="muted small" style="margin:0">Refleksi & sikap</p><p class="stat" style="margin:0;color:var(--info)">${s.refFilled}/${D.REFLECTION.length}</p><p class="small muted" style="margin:0">Penilaian diri: ${s.attitude.complete ? "lengkap" : "belum lengkap"} · ${s.peers} penilaian teman</p></div></div>
        </div>
      </section>
      <section class="stack" aria-labelledby="lencana-title" style="margin-top:32px">
        <div class="row-between"><h2 id="lencana-title" class="section-title" style="margin:0">Lencana</h2><span class="chip gold">${earned}/${badges.length} diraih</span></div>
        ${App.badgeGrid(badges)}
      </section>
      <section class="stack" aria-labelledby="fitur-title" style="margin-top:32px">
        <h2 id="fitur-title" class="section-title">Fitur</h2>
        <h3 class="muted small" style="text-transform:uppercase;letter-spacing:.08em">Belajar</h3>
        <div class="grid grid-feat">
          ${feature("#/materi", "📘", "", "Materi", "Konsep, sintaks, dan alur integrasi Discovery–Inquiry beserta lambang negara.")}
          ${feature("#/penemuan", "🔎", "", "Misi Penemuan", `${App.missions().length} misi Discovery: simbol sila dan lambang Garuda Pancasila.`)}
          ${feature("#/penyelidikan", "🧪", "inq", "Penyelidikan", `${App.investigations().length} penyelidikan Inquiry: hak dan kewajiban di rumah, sekolah, masyarakat.`)}
        </div>
        <h3 class="muted small" style="text-transform:uppercase;letter-spacing:.08em;margin-top:8px">Evaluasi</h3>
        <div class="grid grid-feat">
          ${feature("#/kuis", "📝", "gold", "Kuis Evaluasi", `${D.QUIZ.length} soal LOTS–HOTS dengan pembahasan, KKM ${D.QUIZ_KKM}.`)}
          ${feature("#/refleksi", "💭", "info", "Refleksi & Sikap", "Refleksi terstruktur, penilaian diri, dan antarteman.")}
          ${feature("#/portofolio", "📂", "gold", "Portofolio", "Ringkasan progres, ekspor untuk dosen, impor umpan balik.")}
        </div>
        <h3 class="muted small" style="text-transform:uppercase;letter-spacing:.08em;margin-top:8px">Alat guru & dosen</h3>
        <div class="grid grid-feat">
          ${feature("#/lkpd", "🖨️", "", "LKPD", "Cetak atau unduh LKPD Discovery dan Inquiry untuk siswa SD.")}
          ${feature("#/modul", "📄", "inq", "Modul Ajar", "Susun modul ajar Kurikulum Merdeka dari misi dan penyelidikan, siap cetak atau Word.")}
          ${feature("#/kelas", "📽️", "", "Mode Kelas", "Tampilan proyektor: tahap per layar, petunjuk bertahap, timer, pengacak kelompok.")}
          ${feature("#/konten", "✏️", "gold", "Editor Konten", "Buat misi dan penyelidikan sendiri, bagikan sebagai paket konten.")}
          ${feature("#/dosen", "🎓", "info", "Mode Dosen", "Impor portofolio mahasiswa, nilai dengan rubrik, analitik kelas.")}
          ${feature("#/portal", "🧭", "inq", "Portal 10 Model", "Daftar 10 model pembelajaran, tautan website, dan rekomendasi model.")}
        </div>
      </section>`;
  };

  // ---------- Materi ----------
  function syntaxTable(syntax, caption) {
    return `<div class="table-wrap"><table><caption class="sr-only">${esc(caption)}</caption><thead><tr><th>Tahap</th><th>Kegiatan guru</th><th>Kegiatan siswa</th></tr></thead><tbody>${syntax
      .map((s) => `<tr><td><strong>${s.n}. ${esc(s.nama)}</strong></td><td>${esc(s.guru)}</td><td>${esc(s.siswa)}</td></tr>`)
      .join("")}</tbody></table></div>`;
  }

  const MATERI = {
    discovery: {
      label: "Konsep Discovery",
      html: () => `
        <h2>Discovery Learning (Pembelajaran Penemuan)</h2>
        <p>Discovery Learning menyajikan materi <strong>tidak dalam bentuk final</strong>. Peserta didik mengamati stimulus, mengumpulkan dan mengolah data,
        lalu <strong>menemukan sendiri</strong> konsep yang dituju. Dalam Pendidikan Pancasila, model ini cocok untuk konsep yang dapat "ditemukan" dari pengamatan,
        seperti makna simbol sila dan bagian-bagian lambang negara.</p>
        <div class="grid grid-2">
          <div class="card gold"><h3>Ciri utama</h3><ul><li>Konsep ditemukan siswa, bukan diceramahkan.</li><li>Guru merancang stimulus dan sumber data yang terarah (penemuan terbimbing).</li><li>Siswa mengajukan dugaan lalu membuktikannya.</li><li>Diakhiri generalisasi konsep dengan kalimat sendiri.</li></ul></div>
          <div class="card gold"><h3>Cocok untuk</h3><p>Pemahaman <strong>konsep secara mandiri</strong>.</p><p class="small muted">Contoh materi: simbol sila Pancasila, lambang negara Garuda Pancasila.</p></div>
        </div>
        <h3 style="margin-top:20px">Sintaks Discovery Learning (6 tahap)</h3>${syntaxTable(D.DISC_SYNTAX, "Sintaks Discovery")}`,
    },
    inquiry: {
      label: "Konsep Inquiry",
      html: () => `
        <h2>Inquiry Learning (Pembelajaran Inkuiri)</h2>
        <p>Inquiry Learning melibatkan peserta didik dalam <strong>proses penyelidikan</strong> layaknya ilmuwan kecil: merumuskan masalah, membuat hipotesis,
        mengumpulkan data, menguji hipotesis, dan menyimpulkan. Model ini menumbuhkan <strong>rasa ingin tahu</strong> dan kebiasaan menarik kesimpulan berdasarkan bukti.</p>
        <div class="grid grid-2">
          <div class="card gold"><h3>Ciri utama</h3><ul><li>Berangkat dari fenomena atau pertanyaan nyata.</li><li>Siswa merumuskan hipotesis yang dapat diuji.</li><li>Data dikumpulkan dari observasi, wawancara, atau dokumen.</li><li>Kesimpulan didasarkan pada bukti, bukan pendapat.</li></ul></div>
          <div class="card gold"><h3>Cocok untuk</h3><p><strong>Rasa ingin tahu</strong> dan <strong>penyelidikan</strong>.</p><p class="small muted">Contoh materi: hak dan kewajiban di lingkungan sekitar.</p></div>
        </div>
        <h3 style="margin-top:20px">Sintaks Inquiry Learning (6 tahap)</h3>${syntaxTable(D.INQ_SYNTAX, "Sintaks Inquiry")}`,
    },
    terpadu: {
      label: "Integrasi Discovery–Inquiry",
      html: () => `
        <h2>Mengapa Discovery dan Inquiry digabung?</h2>
        <p>Discovery kuat untuk menemukan <strong>konsep</strong> (apa makna simbol sila dan lambang negara), sedangkan Inquiry kuat untuk menyelidiki
        <strong>penerapan</strong> konsep itu di kehidupan nyata (bagaimana hak dan kewajiban dijalankan). Model terpadu menjadikan
        <strong>konsep sebagai bekal</strong> dan <strong>penyelidikan sebagai wujud penerapannya</strong>.</p>
        <div class="flow" style="margin:16px 0">${flowHTML()}</div>
        <h3>Pemetaan sintaks</h3>
        <div class="table-wrap"><table><thead><tr><th>Fase terpadu</th><th>Sintaks Discovery</th><th>Sintaks Inquiry</th><th>Produk/bukti</th></tr></thead><tbody>
          <tr><td>1. Memantik rasa ingin tahu</td><td>1. Stimulasi<br>2. Identifikasi masalah</td><td>–</td><td>Pengamatan, pertanyaan, dugaan (terkunci)</td></tr>
          <tr><td>2. Menemukan konsep</td><td>3. Pengumpulan data<br>4. Pengolahan data<br>5. Pembuktian</td><td>–</td><td>Catatan petunjuk, pencocokan, revisi dugaan</td></tr>
          <tr><td>3. Merancang penyelidikan</td><td>6. Generalisasi (konsep sebagai bekal)</td><td>1. Orientasi<br>2. Merumuskan masalah<br>3. Hipotesis</td><td>Kesimpulan konsep, rumusan masalah, hipotesis (terkunci)</td></tr>
          <tr><td>4. Menyelidiki</td><td>–</td><td>4. Mengumpulkan data<br>5. Menguji hipotesis</td><td>Tabel data, klasifikasi hak–kewajiban, keputusan berbasis bukti</td></tr>
          <tr><td>5. Menyimpulkan & bertindak</td><td>–</td><td>6. Merumuskan kesimpulan</td><td>Kesimpulan, rencana aksi, refleksi, penilaian sikap</td></tr>
        </tbody></table></div>
        <h3 style="margin-top:20px">Contoh alokasi waktu (1 JP SD = 35 menit)</h3>
        <ul><li><strong>Pertemuan 1 (2 JP):</strong> Discovery tahap 1–4 (simbol sila/lambang Garuda).</li><li><strong>Pertemuan 2 (2 JP):</strong> Discovery tahap 5–6, Inquiry tahap 1–3.</li>
        <li><strong>Antarpertemuan:</strong> Inquiry tahap 4 (wawancara/observasi di rumah dan sekolah).</li><li><strong>Pertemuan 3 (2 JP):</strong> Inquiry tahap 5–6, refleksi, dan penilaian sikap.</li></ul>
        <h3>Asesmen</h3>
        <div class="table-wrap"><table><thead><tr><th>Jenis</th><th>Instrumen di JELAJAH</th></tr></thead><tbody>
          <tr><td>Diagnostik</td><td>Pengamatan stimulus dan pengetahuan awal pada tahap orientasi</td></tr>
          <tr><td>Formatif</td><td>Dugaan/hipotesis terkunci, umpan balik pencocokan, rumusan masalah, dan tabel data</td></tr>
          <tr><td>Sumatif</td><td>Rubrik Discovery, rubrik Inquiry (0–4 berbobot), dan kuis evaluasi</td></tr>
          <tr><td>Sikap</td><td>Penilaian diri dimensi Profil Pelajar Pancasila dan penilaian antarteman</td></tr>
        </tbody></table></div>`,
    },
    pancasila: {
      label: "Lambang & CP",
      html: () => `
        <h2>Simbol sila, lambang negara, dan capaian pembelajaran</h2>
        <div class="grid grid-5">${D.SILA.map((s) => `<div class="card sila-card"><div class="ikon" aria-hidden="true">${s.ikon}</div><h3>Sila ${s.n}</h3><p class="small">${esc(s.nama)}</p><span class="chip gold">${esc(s.simbol)}</span></div>`).join("")}</div>
        <h3 style="margin-top:20px">Bagian lambang negara Garuda Pancasila</h3>
        <div class="table-wrap"><table><thead><tr><th>Bagian</th><th>Makna</th></tr></thead><tbody>${D.LAMBANG.map((l) => `<tr><td>${esc(l.bagian)}</td><td>${esc(l.makna)}</td></tr>`).join("")}</tbody></table></div>
        <p class="small muted">Rujukan: <a href="${esc(D.GARUDA_REF.uu)}" target="_blank" rel="noopener noreferrer">UU No. 24 Tahun 2009 ↗</a> tentang Bendera, Bahasa, dan Lambang Negara, serta Lagu Kebangsaan.
        Lihat gambar resmi lambang negara di <a href="${esc(D.GARUDA_REF.gambar)}" target="_blank" rel="noopener noreferrer">sumber ini ↗</a>.</p>
        <p class="alert alert-info small">Website ini tidak menampilkan gambar lambang negara karena UU 24/2009 membatasi penggunaannya (Pasal 52 dan Pasal 57). Untuk pembelajaran, gunakan lambang Garuda Pancasila yang wajib terpasang di ruang kelas (Pasal 51), dan jangan mencoret atau menempelinya.</p>
        <h3 style="margin-top:20px">Hak dan kewajiban</h3>
        <p><strong>Hak</strong> adalah sesuatu yang patut kita terima. <strong>Kewajiban</strong> adalah sesuatu yang harus kita lakukan. Keduanya harus dijalankan
        <strong>seimbang</strong>—mendahulukan kewajiban sebelum menuntut hak—sebagai wujud sila ke-5.</p>
        <h3 style="margin-top:20px">${esc(D.CP.judul)}</h3>
        <ul>${D.CP.poin.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <p class="alert alert-warn small">${esc(D.CP.catatan)}</p>
        <h3>Dimensi Profil Pelajar Pancasila</h3>
        <ol>${D.DIMENSIONS.map((d) => `<li>${esc(d.label)}</li>`).join("")}</ol>`,
    },
  };

  App.pages.materi = function () {
    const tab = MATERI[App.ui.materiTab] ? App.ui.materiTab : "discovery";
    return `<div class="page-head"><h1>Materi</h1><p>Landasan konsep sebelum mempraktikkan misi penemuan dan penyelidikan.</p></div>
      <div class="tabs" role="tablist" aria-label="Bagian materi">${Object.entries(MATERI)
        .map(([k, m]) => `<button type="button" role="tab" id="tab-${k}" aria-selected="${k === tab}" aria-controls="materi-panel" data-action="materi-tab" data-tab="${k}">${esc(m.label)}</button>`)
        .join("")}</div>
      <section class="card" id="materi-panel" role="tabpanel" aria-labelledby="tab-${tab}">
        <div class="row" style="justify-content:flex-end">${App.speakBtn("materi-text")}</div>
        <div id="materi-text">${MATERI[tab].html()}</div>
      </section>`;
  };
  App.actions["materi-tab"] = (el) => {
    App.ui.materiTab = el.dataset.tab;
    App.render({ focusSel: "#tab-" + el.dataset.tab });
  };

  // ---------- Pengaturan ----------
  App.pages.pengaturan = function () {
    const s = App.state.settings;
    const kb = (App.storageBytes() / 1024).toFixed(1);
    const opt = (v, cur, label) => `<option value="${v}" ${Number(cur) === v ? "selected" : ""}>${label}</option>`;
    return `<div class="page-head"><h1>Pengaturan</h1><p>Identitas, aksesibilitas, dan penyimpanan.</p></div>
      <div class="grid grid-2">
        ${App.profileForm()}
        <section class="card" aria-labelledby="a11y-title">
          <h2 id="a11y-title">Aksesibilitas</h2>
          <div class="field"><label for="set-scale">Ukuran teks</label><select id="set-scale" data-change="setting" data-key="scale">
            ${opt(1, s.scale, "Normal (100%)")}${opt(1.15, s.scale, "Besar (115%)")}${opt(1.3, s.scale, "Sangat besar (130%)")}</select></div>
          <label class="check"><input type="checkbox" data-change="setting" data-key="contrast" ${s.contrast ? "checked" : ""}><span>Kontras tinggi</span></label>
          <label class="check"><input type="checkbox" data-change="setting" data-key="motion" ${s.motion ? "checked" : ""}><span>Kurangi animasi</span></label>
          <div class="field" style="margin-top:10px"><label for="set-tts">Kecepatan suara bacakan</label><select id="set-tts" data-change="setting" data-key="ttsRate">
            ${opt(0.8, s.ttsRate, "Lambat")}${opt(0.95, s.ttsRate, "Normal")}${opt(1.15, s.ttsRate, "Cepat")}</select>
            <span class="hint">Fitur bacakan memakai suara bawaan browser; tidak ada teks yang dikirim ke server.</span></div>
          <h3>Pakai tanpa internet</h3>
          <p class="small">Setelah dibuka sekali lewat internet, JELAJAH tetap bisa dipakai tanpa sinyal dan dapat dipasang seperti aplikasi di HP/laptop.</p>
          ${App.platform.ios && !App.platform.standalone ? `<p class="alert alert-info small" id="ios-install"><strong>iPhone/iPad:</strong> buka di Safari, ketuk tombol <strong>Bagikan</strong> (kotak dengan panah ke atas), lalu pilih <strong>Tambahkan ke Layar Utama</strong>.</p>` : ""}
          ${App.platform.android && !App.platform.standalone && !App.installPrompt ? `<p class="small muted">Android: buka menu ⋮ di Chrome, lalu pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>.</p>` : ""}
          <p><button type="button" class="btn btn-secondary" id="install-app" data-action="install-app" ${App.installPrompt ? "" : "hidden"}>📲 Pasang aplikasi</button>
          <span class="small muted">${"serviceWorker" in navigator && /^https?:$/.test(location.protocol) ? (navigator.serviceWorker.controller ? "Mode offline aktif." : "Mode offline aktif setelah halaman dimuat ulang.") : "Mode offline memerlukan akses lewat http/https."}</span></p>
          ${App.iosStorageNote()}
          <h3>Penyimpanan</h3>
          <p class="small">Data tersimpan di browser ini (± ${kb} KB). Data akan hilang jika riwayat/situs dihapus—cadangkan lewat <a href="#/portofolio">Portofolio</a>.</p>
        </section>
      </div>`;
  };
  App.changes.setting = function (el) {
    const key = el.dataset.key;
    App.state.settings[key] = el.type === "checkbox" ? el.checked : Number(el.value);
    App.save();
    App.applySettings();
  };
})();
