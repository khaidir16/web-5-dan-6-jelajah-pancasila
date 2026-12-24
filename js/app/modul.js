/* Generator modul ajar (komponen Kurikulum Merdeka) dari misi/penyelidikan terpilih. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const JP_MENIT = 35;

  const defaults = () => ({ type: "terpadu", missionId: D.MISSIONS[0].id, invId: D.INVESTIGATIONS[0].id, sekolah: "", kelas: "IV", semester: "Ganjil", tahun: "", jp: 4, jumlah: 28 });
  const prefs = () => (App.state.modul = Object.assign(defaults(), App.state.modul || {}));

  const list = (xs) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const olist = (xs) => `<ol>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
  const fallbackTujuan = (item, kind) =>
    item.tujuan ||
    (kind === "disc"
      ? [`Peserta didik dapat menemukan konsep ${String(item.tema || item.judul).toLowerCase()} melalui pengamatan dan pengolahan data.`, "Peserta didik dapat menyimpulkan konsep dengan kalimat sendiri."]
      : [`Peserta didik dapat menyelidiki hak dan kewajiban di lingkungan ${String(item.lingkungan || "").toLowerCase()}.`, "Peserta didik dapat menyimpulkan temuan berdasarkan data dan merencanakan aksi."]);

  // Bobot waktu per tahap sintaks (tahap pengolahan/pengumpulan data lebih lama).
  const W_DISC = [1, 1, 2, 2, 1.5, 1.5];
  const W_INQ = [1, 1, 1, 2.5, 2, 1.5];

  function stepsDisc(m) {
    const items = m.matching.items.map((it) => it.teks).join("; ");
    return [
      [`Guru menampilkan stimulus “${m.judul}” dan membacakan cerita: ${m.narasi[0]}`, "Peserta didik mengamati stimulus dan menuliskan hal yang mereka lihat."],
      [`Guru mengajukan pertanyaan pemantik: ${m.pemantik.join(" ")}`, "Peserta didik menyusun pertanyaan dan menuliskan dugaan sementara pada LKPD langkah 2."],
      [`Guru membagikan kartu petunjuk (${m.clues.map((c) => c.judul).join(", ")}) tanpa menjelaskan jawabannya.`, "Peserta didik membaca kartu petunjuk dan mencatat informasi penting secara berkelompok."],
      [`Guru membimbing pengolahan data: ${m.matching.instruksi}`, `Peserta didik mencocokkan data (${items}) dan menuliskan pola yang ditemukan.`],
      ["Guru meminta kelompok membandingkan dugaan awal dengan hasil pengolahan data.", "Peserta didik menyatakan dugaan terbukti/sebagian/tidak, lalu merevisinya dengan bukti."],
      [`Guru membantu merumuskan konsep dan meluruskan miskonsepsi. Konsep kunci: ${m.konsep.join(" ")}`, "Peserta didik menuliskan kesimpulan dengan kalimat sendiri dan mempresentasikannya."],
    ];
  }

  function stepsInq(inv) {
    const baik = inv.rumusanOpsi.find((o) => o.kategori === "baik");
    return [
      [`Guru menyampaikan tujuan dan menceritakan fenomena: ${inv.fenomena[0]}`, "Peserta didik menyimak fenomena dan mengungkapkan pengetahuan awal tentang hak dan kewajiban."],
      [`Guru membimbing perumusan masalah. Contoh rumusan yang baik: “${baik ? baik.teks : "-"}”`, "Peserta didik menuliskan rumusan masalah kelompok dalam kalimat tanya."],
      ["Guru mendorong peserta didik membuat jawaban sementara yang dapat diuji (pola “Jika …, maka …”).", "Peserta didik menuliskan hipotesis pada LKPD tahap 3."],
      [`Guru memfasilitasi pengumpulan data dari sumber: ${inv.sumber.map((d) => `${d.jenis.toLowerCase()} (${d.judul})`).join(", ")}.`, "Peserta didik melakukan wawancara/pengamatan dan mengisi tabel data minimal 3 temuan."],
      ["Guru membimbing pengelompokan data menjadi hak dan kewajiban serta penilaian hipotesis.", "Peserta didik mengelompokkan pernyataan, lalu memutuskan hipotesis diterima/sebagian/ditolak dengan bukti."],
      [`Guru membantu menarik kesimpulan dan merencanakan aksi. Contoh aksi: ${inv.aksi}`, "Peserta didik menuliskan kesimpulan, rencana aksi, dan sila yang tercermin."],
    ];
  }

  function kegiatan(syntax, steps, weights, menit, judulPertemuan) {
    const intiTotal = menit - Math.round(menit * 0.1) - Math.round(menit * 0.1);
    const pend = Math.round(menit * 0.1);
    const pen = menit - intiTotal - pend;
    const alloc = C.allocateMinutes(intiTotal, weights);
    const rows = syntax
      .map((s, i) => `<tr><td>${s.n}. ${esc(s.nama)}</td><td>${esc(steps[i][0])}</td><td>${esc(steps[i][1])}</td><td style="text-align:center">${alloc[i]}′</td></tr>`)
      .join("");
    return `<h3>${esc(judulPertemuan)} (${menit} menit)</h3>
      <p><strong>Pendahuluan (${pend} menit)</strong></p>
      ${olist(["Guru membuka dengan salam, doa bersama, dan memeriksa kehadiran.", "Guru melakukan apersepsi dan menyampaikan tujuan pembelajaran.", "Guru membentuk kelompok heterogen beranggota 4–5 peserta didik."])}
      <p><strong>Kegiatan inti (${intiTotal} menit)</strong></p>
      <table><thead><tr><th style="width:20%">Sintaks</th><th>Kegiatan guru</th><th>Kegiatan peserta didik</th><th style="width:8%">Waktu</th></tr></thead><tbody>${rows}</tbody></table>
      <p><strong>Penutup (${pen} menit)</strong></p>
      ${olist(["Peserta didik bersama guru menyimpulkan pembelajaran.", "Peserta didik mengisi refleksi singkat.", "Guru menyampaikan tindak lanjut dan menutup dengan doa."])}`;
  }

  function rubricHTML(rubric, title) {
    return `<p><strong>${esc(title)}</strong></p><table><thead><tr><th>Kriteria</th>${rubric[0].levels.map((l) => `<th>${l.score}</th>`).join("")}</tr></thead><tbody>${rubric
      .map((c) => `<tr><td>${esc(c.judul)} (×${c.weight})</td>${c.levels.map((l) => `<td>${esc(l.descriptor)}</td>`).join("")}</tr>`)
      .join("")}</tbody></table>`;
  }

  App.modulHTML = function () {
    const p = prefs();
    const prof = App.state.profile;
    const m = App.findMission(p.missionId) || D.MISSIONS[0];
    const inv = p.type === "terpadu" ? App.findInv(m.inquiry) || App.findInv(p.invId) || D.INVESTIGATIONS[0] : App.findInv(p.invId) || D.INVESTIGATIONS[0];
    const useDisc = p.type !== "inq";
    const useInq = p.type !== "disc";
    const jp = Math.max(p.type === "terpadu" ? 2 : 1, Number(p.jp) || 2);
    const total = jp * JP_MENIT;
    const meetings = p.type === "terpadu" ? [Math.ceil(jp / 2) * JP_MENIT, Math.floor(jp / 2) * JP_MENIT || JP_MENIT] : [total];
    const model = p.type === "terpadu" ? "Discovery Learning dan Inquiry Learning (terpadu)" : useDisc ? "Discovery Learning" : "Inquiry Learning";
    const judul = p.type === "terpadu" ? `${m.judul} & ${inv.judul}` : useDisc ? m.judul : inv.judul;
    const fase = useDisc ? m.fase : inv.fase;
    const tujuan = [].concat(useDisc ? fallbackTujuan(m, "disc") : [], useInq ? fallbackTujuan(inv, "inq") : []);
    const pemahaman = [useDisc ? m.pemahaman || m.konsep[0] : null, useInq ? inv.pemahaman || inv.kesimpulanModel : null].filter(Boolean);
    const pemantik = [].concat(useDisc ? m.pemantik : [], useInq ? inv.pemantik : []);
    const dims = useDisc && useInq ? ["Bernalar kritis", "Mandiri", "Bergotong royong", "Berkebinekaan global"] : useDisc ? ["Bernalar kritis", "Mandiri", "Berkebinekaan global"] : ["Bernalar kritis", "Bergotong royong", "Beriman, bertakwa kepada Tuhan YME, dan berakhlak mulia"];
    const v = (x, fb) => esc(String(x || "").trim() || fb);
    const kegiatanHTML =
      p.type === "terpadu"
        ? kegiatan(D.DISC_SYNTAX, stepsDisc(m), W_DISC, meetings[0], "Pertemuan 1 — Discovery Learning") +
          `<p><em>Antarpertemuan:</em> peserta didik mengumpulkan data hak dan kewajiban di ${esc(inv.lingkungan.toLowerCase())} (wawancara/pengamatan).</p>` +
          kegiatan(D.INQ_SYNTAX, stepsInq(inv), W_INQ, meetings[1], "Pertemuan 2 — Inquiry Learning")
        : useDisc
          ? kegiatan(D.DISC_SYNTAX, stepsDisc(m), W_DISC, total, "Pertemuan 1 — Discovery Learning")
          : kegiatan(D.INQ_SYNTAX, stepsInq(inv), W_INQ, total, "Pertemuan 1 — Inquiry Learning");
    const bacaan = [].concat(useDisc ? m.clues.map((c) => `${c.judul}: ${c.isi}`) : [], useInq ? inv.sumber.map((d) => `${d.judul} (${d.jenis}): ${d.isi}`) : []);
    return `<div class="lkpd modul">
      <h1>MODUL AJAR PENDIDIKAN PANCASILA</h1>
      <p class="sub"><strong>${esc(judul)}</strong><br>Model: ${esc(model)}</p>
      <h2>A. Informasi Umum</h2>
      <p><strong>1. Identitas modul</strong></p>
      <table class="ident">
        <tr><td>Penyusun</td><td>: ${v(prof.nama, "....................")}${prof.nim ? " (" + esc(prof.nim) + ")" : ""}</td></tr>
        <tr><td>Satuan pendidikan</td><td>: ${v(p.sekolah, "....................")}</td></tr>
        <tr><td>Tahun ajaran</td><td>: ${v(p.tahun, "....................")}</td></tr>
        <tr><td>Jenjang / kelas</td><td>: SD / ${v(p.kelas, "....")} (${esc(fase)})</td></tr>
        <tr><td>Semester</td><td>: ${v(p.semester, "....")}</td></tr>
        <tr><td>Mata pelajaran</td><td>: Pendidikan Pancasila</td></tr>
        <tr><td>Alokasi waktu</td><td>: ${jp} JP × ${JP_MENIT} menit${p.type === "terpadu" ? " (2 pertemuan)" : ""}</td></tr>
      </table>
      <p><strong>2. Kompetensi awal</strong></p>
      ${list([useDisc ? "Peserta didik sudah mengenal lambang Garuda Pancasila dan bunyi kelima sila." : null, useInq ? "Peserta didik sudah mengenal aturan sederhana di rumah dan sekolah." : null].filter(Boolean))}
      <p><strong>3. Profil Pelajar Pancasila</strong></p>${list(dims)}
      <p><strong>4. Sarana dan prasarana</strong></p>
      ${list([useDisc ? "Lambang Garuda Pancasila yang terpasang di kelas sebagai bahan pengamatan" : null, useDisc ? "Kartu petunjuk (dicetak dari lampiran)" : null, useInq ? "Lembar wawancara dan tabel data" : null, "LKPD, alat tulis, papan tulis"].filter(Boolean))}
      <p><strong>5. Target peserta didik:</strong> peserta didik reguler, ${v(p.jumlah, "28")} orang.</p>
      <p><strong>6. Model pembelajaran:</strong> ${esc(model)}; metode diskusi kelompok, tanya jawab, penugasan; moda tatap muka.</p>
      <h2>B. Komponen Inti</h2>
      <p><strong>1. Tujuan pembelajaran</strong></p>${olist(tujuan)}
      <p><strong>2. Pemahaman bermakna</strong></p>${list(pemahaman)}
      <p><strong>3. Pertanyaan pemantik</strong></p>${list(pemantik)}
      <p><strong>4. Kegiatan pembelajaran</strong></p>${kegiatanHTML}
      <p><strong>5. Asesmen</strong></p>
      <table><thead><tr><th style="width:18%">Jenis</th><th>Teknik dan instrumen</th></tr></thead><tbody>
        <tr><td>Diagnostik</td><td>Tanya jawab pengetahuan awal ${useDisc ? "(pengamatan stimulus)" : ""}${useInq ? " (orientasi fenomena)" : ""}</td></tr>
        <tr><td>Formatif</td><td>Observasi diskusi; LKPD ${useDisc ? "(dugaan, pencocokan, pembuktian)" : ""}${useInq ? " (rumusan masalah, hipotesis, tabel data)" : ""}; cek pemahaman 3 soal</td></tr>
        <tr><td>Sumatif</td><td>Rubrik ${useDisc ? "Discovery" : ""}${useDisc && useInq ? " dan " : ""}${useInq ? "Inquiry" : ""} (lampiran); tes pilihan ganda</td></tr>
        <tr><td>Sikap</td><td>Penilaian diri dan antarteman dimensi Profil Pelajar Pancasila</td></tr>
      </tbody></table>
      <p><strong>6. Pengayaan dan remedial</strong></p>
      ${list(["Pengayaan: peserta didik yang sudah tuntas membuat poster atau peta konsep untuk dipajang di kelas.", "Remedial: peserta didik yang belum tuntas mengulang tahap pengolahan data bersama guru dengan kartu petunjuk yang lebih sederhana."])}
      <p><strong>7. Refleksi</strong></p>
      ${list(["Peserta didik: Apa yang kutemukan hari ini? Bagian mana yang paling sulit? Apa yang akan kulakukan setelah ini?", "Pendidik: Apakah setiap tahap sintaks terlaksana? Kelompok mana yang perlu bimbingan? Apa yang perlu diperbaiki pada pertemuan berikutnya?"])}
      <h2>C. Lampiran</h2>
      <p><strong>1. Bahan bacaan guru dan peserta didik</strong></p>${list(bacaan)}
      <p><strong>2. Rubrik penilaian</strong></p>${useDisc ? rubricHTML(D.RUBRIC_DISC, "Rubrik Discovery (skor 0–4)") : ""}${useInq ? rubricHTML(D.RUBRIC_INQ, "Rubrik Inquiry (skor 0–4)") : ""}
      <p><strong>3. Glosarium</strong></p>
      ${list(["Dugaan sementara/hipotesis: jawaban sementara yang akan dibuktikan dengan data.", "Generalisasi: kesimpulan umum dari data yang sudah diolah.", "Hak: sesuatu yang patut diterima.", "Kewajiban: sesuatu yang harus dilakukan."])}
      <p><strong>4. Daftar pustaka</strong></p>
      ${list(["Kemendikbudristek. Panduan Pembelajaran dan Asesmen. Jakarta.", "Sanjaya, W. (2006). Strategi Pembelajaran Berorientasi Standar Proses Pendidikan. Jakarta: Kencana.", "Syah, M. (2004). Psikologi Pendidikan dengan Pendekatan Baru. Bandung: Remaja Rosdakarya.", "Undang-Undang Nomor 24 Tahun 2009 tentang Bendera, Bahasa, dan Lambang Negara, serta Lagu Kebangsaan."])}
      <p><strong>5. LKPD</strong></p>
      ${useDisc ? App.lkpdFor("disc", m, false) : ""}${useInq ? App.lkpdFor("inq", inv, false) : ""}
    </div>`;
  };

  App.pages.modul = function () {
    const p = prefs();
    const sel =
      p.type === "inq"
        ? `<div class="field"><label for="md-item">Penyelidikan</label><select id="md-item" data-change="modul" data-key="invId">${App.investigations()
            .map((x) => `<option value="${esc(x.id)}" ${x.id === p.invId ? "selected" : ""}>${esc(x.judul)}</option>`)
            .join("")}</select></div>`
        : `<div class="field"><label for="md-item">Misi${p.type === "terpadu" ? " (penyelidikan mengikuti tautan misi)" : ""}</label><select id="md-item" data-change="modul" data-key="missionId">${App.missions()
            .map((x) => `<option value="${esc(x.id)}" ${x.id === p.missionId ? "selected" : ""}>${esc(x.judul)}</option>`)
            .join("")}</select></div>`;
    const field = (key, label, type, extra) =>
      `<div class="field"><label for="md-${key}">${label}</label><input id="md-${key}" type="${type || "text"}" value="${esc(p[key])}" data-change="modul-field" data-key="${key}" ${extra || ""}></div>`;
    return `<div class="page-head"><h1>Generator Modul Ajar</h1>
      <p>Susun modul ajar Pendidikan Pancasila berformat Kurikulum Merdeka (informasi umum, komponen inti, lampiran) dari misi dan penyelidikan di JELAJAH. Hasilnya bisa dicetak atau diunduh sebagai dokumen Word untuk disunting.</p></div>
      <div class="card"><div class="grid grid-3">
        <div class="field"><label for="md-type">Jenis modul</label><select id="md-type" data-change="modul" data-key="type">
          <option value="terpadu" ${p.type === "terpadu" ? "selected" : ""}>Terpadu Discovery + Inquiry (2 pertemuan)</option>
          <option value="disc" ${p.type === "disc" ? "selected" : ""}>Discovery saja</option>
          <option value="inq" ${p.type === "inq" ? "selected" : ""}>Inquiry saja</option></select></div>
        ${sel}
        ${field("sekolah", "Satuan pendidikan", "text", 'placeholder="mis. SD Negeri 1 Harapan"')}
        ${field("kelas", "Kelas")}
        ${field("semester", "Semester")}
        ${field("tahun", "Tahun ajaran", "text", 'placeholder="mis. 2026/2027"')}
        ${field("jp", "Alokasi waktu (JP @35 menit)", "number", 'min="1" max="12"')}
        ${field("jumlah", "Jumlah peserta didik", "number", 'min="1" max="60"')}
      </div>
      <p class="small muted">Penyusun diambil dari identitas di <a href="#/pengaturan">Pengaturan</a>. Periksa kembali format modul ajar terbaru yang dipakai sekolah Anda sebelum digunakan.</p>
      <div class="row"><button type="button" class="btn" data-action="modul-print">🖨️ Cetak / simpan PDF</button><button type="button" class="btn btn-secondary" data-action="modul-doc">⬇️ Unduh .doc (Word)</button></div></div>
      <h2 style="margin-top:20px">Pratinjau</h2><div class="lkpd-preview" id="modul-preview">${App.modulHTML()}</div>`;
  };

  App.changes.modul = (el) => {
    const p = prefs();
    const key = el.dataset.key;
    p[key] = el.type === "number" ? Number(el.value) : el.value;
    App.save();
    App.render({ focusSel: "#" + el.id });
  };
  // Kolom isian hanya memperbarui pratinjau; tidak merender ulang halaman agar fokus dan klik tidak hilang.
  App.changes["modul-field"] = (el) => {
    const p = prefs();
    p[el.dataset.key] = el.type === "number" ? Number(el.value) : el.value;
    App.save();
    const box = document.getElementById("modul-preview");
    if (box) box.innerHTML = App.modulHTML();
  };
  App.actions["modul-print"] = () => App.printHTML(App.modulHTML());
  App.actions["modul-doc"] = () => {
    const p = prefs();
    const id = p.type === "inq" ? p.invId : p.missionId;
    App.downloadDoc(`Modul-Ajar-${p.type}-${App.slug(id)}`, App.modulHTML());
    App.toast("Modul ajar diunduh.");
  };
})();
