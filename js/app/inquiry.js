/* Penyelidikan Inquiry Learning: enam tahap berurutan dengan hipotesis permanen. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const TOTAL = 6;
  const KAT = { baik: ["ok", "Tepat"], kurang: ["warn", "Kurang tepat"], tidak: ["", "Tidak tepat"] };
  const VERDICT = { diterima: ["ok", "Hipotesis diterima"], sebagian: ["warn", "Diterima sebagian"], ditolak: ["", "Hipotesis ditolak"] };
  const MIN_DATA = 3;
  App.INQ_VERDICT = VERDICT;

  const findInv = (id) => App.findInv(id);
  const invState = (id) => {
    const st = (App.state.inq[id] = App.state.inq[id] || {});
    st.data = st.data || [];
    st.rumusanTries = st.rumusanTries || [];
    return st;
  };
  const fk = (id, n) => `inq:${id}:${n}`;
  const str = App.str;
  const photoCount = (st) => (st.data || []).filter((d) => d.foto).length;
  const typeLabel = (v) => (D.DATA_TYPES.find((t) => t.value === v) || { label: v }).label;

  App.pages.penyelidikan = function (id) {
    if (id) return invPage(id);
    const cards = App.investigations().map((inv) => {
      const st = App.state.inq[inv.id];
      const done = C.countDone(App.stagesDone(st), TOTAL);
      const cta = done === TOTAL ? "Lihat hasil" : done || (st && Object.keys(st).length) ? "Lanjutkan" : "Mulai selidiki";
      return `<a class="card card-link act-card inq ${inv.custom ? "custom" : ""}" href="#/penyelidikan/${esc(inv.id)}">
        <div class="act-head"><span class="act-icon" aria-hidden="true">${esc(inv.ikon || "🧪")}</span><span class="chip">${done === TOTAL ? "✓ Tuntas" : "Lingkungan " + esc(inv.lingkungan)}</span></div>
        <div class="act-body">
          <span class="small muted" style="font-weight:700;text-transform:uppercase;letter-spacing:.06em">${esc(inv.fase)}</span>
          <h3>${esc(inv.judul)}</h3>
          <p class="small muted" style="margin:0">${esc(inv.ringkas)}</p>
          <p style="margin:4px 0 0">${App.silaChips(inv.sila)}</p>
          <div class="act-foot">${App.stageDots(st, TOTAL)}<span class="small muted">${done}/${TOTAL} tahap</span><span class="act-cta">${cta} →</span></div>
        </div>
      </a>`;
    }).join("");
    return `<div class="page-head"><h1>Penyelidikan (Inquiry)</h1>
      <p>Selidiki hak dan kewajiban di rumah, sekolah, dan masyarakat melalui enam sintaks Inquiry Learning: dari fenomena, rumusan masalah, hipotesis, data, hingga kesimpulan dan aksi.</p></div>
      <div class="grid grid-3">${cards}</div>`;
  };

  function invPage(id) {
    const inv = findInv(id);
    if (!inv) return App.pages.notfound();
    const st = App.state.inq[id] || { data: [], rumusanTries: [] };
    const access = C.stageAccess(TOTAL, App.stagesDone(st));
    const cur = App.pickStage(TOTAL, access, App.ui.inqStage[id]);
    App.ui.inqStage[id] = cur;
    const panel = [null, s1, s2, s3, s4, s5, s6][cur](inv, Object.assign({ data: [], rumusanTries: [] }, st));
    return `<p class="breadcrumb"><a href="#/penyelidikan">Penyelidikan</a> / ${esc(inv.judul)}</p>
      <div class="page-head"><h1>${esc(inv.judul)}</h1><p class="row"><span class="chip info">Lingkungan ${esc(inv.lingkungan)}</span><span class="chip">${esc(inv.fase)}</span>${App.silaChips(inv.sila)}</p></div>
      <section class="case-reader" aria-labelledby="fen-title">
        <div class="row-between"><h2 id="fen-title" style="font-size:1.1rem;margin:0">Fenomena</h2>${App.speakBtn("fen-text")}</div>
        <div id="fen-text">${inv.fenomena.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      </section>
      <details style="margin-top:12px"><summary>Pertanyaan pemantik</summary><ul>${inv.pemantik.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></details>
      ${App.stepper(D.INQ_SYNTAX, access, cur, "inq-stage", id)}
      <section class="card accent" aria-labelledby="stage-title">${App.stageIntro(D.INQ_SYNTAX, cur, TOTAL, "Inquiry")}${panel}</section>`;
  }

  const next = (inv, n) => App.nextBtn("inq-stage", inv.id, n, TOTAL);
  const savedNote = (x, inv, n) => (x ? `<div class="alert alert-ok" style="margin-top:14px"><p>Tersimpan ${C.formatDate(x.at)}.</p>${next(inv, n)}</div>` : "");

  function s1(inv, st) {
    const k = fk(inv.id, 1);
    const x = st.s1 || {};
    return `<form data-handler="inq1" data-form="${k}" data-id="${inv.id}">
      ${App.textarea("awal", "Pengetahuan awal: apa yang kamu ketahui tentang hak dan kewajiban dalam fenomena ini?", App.val(k, "awal", x.awal), { required: true, rows: 3, hint: "Minimal 5 kata. Tidak apa-apa jika belum tepat." })}
      ${App.textarea("menarik", "Bagian fenomena yang paling mengganjal atau menarik", App.val(k, "menarik", x.menarik), { required: true, rows: 2 })}
      <button class="btn" type="submit">${st.s1 ? "Perbarui" : "Simpan orientasi"}</button></form>${savedNote(st.s1, inv, 1)}`;
  }

  function s2(inv, st) {
    const k = fk(inv.id, 2);
    const x = st.s2 || {};
    const tried = new Set(st.rumusanTries);
    const last = st.rumusanTries[st.rumusanTries.length - 1];
    const options = inv.rumusanOpsi
      .map((o) => {
        let cls = "";
        if (st.s2 && o.kategori === "baik") cls = "correct";
        else if (tried.has(o.id) && o.kategori !== "baik") cls = "wrong";
        const fb = tried.has(o.id) || st.s2 ? `<div class="small" style="margin-top:6px"><span class="chip ${KAT[o.kategori][0]}">${KAT[o.kategori][1]}</span> ${esc(o.umpanBalik)}</div>` : "";
        return `<label class="option ${cls}"><input type="radio" name="pilihan" value="${esc(o.id)}" ${(x.pilihan || last) === o.id ? "checked" : ""} required>
          <span><strong>${esc(String(o.id).toUpperCase())}.</strong> ${esc(o.teks)}${fb}</span></label>`;
      })
      .join("");
    const status = st.s2
      ? `<div class="alert alert-ok"><p>Rumusan masalah yang baik ditemukan dalam ${st.rumusanTries.length} percobaan${x.firstCorrect ? " (langsung tepat)" : ""}.</p>${next(inv, 2)}</div>`
      : st.rumusanTries.length
        ? `<div class="alert alert-warn" role="status"><p>Pilihan terakhir belum tepat. Baca umpan baliknya: rumusan masalah yang baik bersifat terbuka dan dapat diselidiki.</p></div>`
        : "";
    return `${status}<form data-handler="inq2" data-form="${k}" data-id="${inv.id}">
      <fieldset><legend>Manakah rumusan masalah yang paling baik untuk diselidiki?</legend>${options}</fieldset>
      ${App.textarea("rumusan", "Tulis rumusan masalah kelompokmu sendiri (kalimat tanya)", App.val(k, "rumusan", x.rumusan), { required: true, rows: 2, hint: "Harus diakhiri tanda tanya (?)." })}
      <button class="btn" type="submit">${st.s2 ? "Perbarui rumusan" : "Periksa rumusan"}</button></form>`;
  }

  function s3(inv, st) {
    if (st.s3) {
      return `<div class="alert alert-ok"><p><strong>Hipotesis terkunci</strong> (${C.formatDate(st.s3.at)}). Hipotesis akan diuji dengan data di tahap 5.</p></div>
        <h3>Rumusan masalah</h3><div class="locked-answer">${esc(st.s2 ? st.s2.rumusan : "")}</div>
        <h3 style="margin-top:12px">Hipotesis</h3><div class="locked-answer">${esc(st.s3.hipotesis)}</div>
        <p style="margin-top:14px">${next(inv, 3)}</p>`;
    }
    const k = fk(inv.id, 3);
    return `<p class="small muted">Rumusan masalahmu: <strong>${esc(st.s2 ? st.s2.rumusan : "")}</strong></p>
      <form data-handler="inq3" data-form="${k}" data-id="${inv.id}">
      ${App.textarea("hipotesis", "Hipotesis (jawaban sementara)", App.val(k, "hipotesis"), { required: true, rows: 3, hint: "Minimal 8 kata, mis. “Jika …, maka …”. Hipotesis dikunci permanen setelah dikirim." })}
      <button class="btn" type="submit">Kunci hipotesis</button></form>`;
  }

  function s4(inv, st) {
    const k = fk(inv.id, "data");
    const sources = inv.sumber
      .map((d) => `<div class="clue open"><div class="clue-title"><span class="chip info">${esc(d.jenis)}</span>${esc(d.judul)}</div><p class="small" style="margin:0">${esc(d.isi)}</p></div>`)
      .join("");
    const rows = st.data.length
      ? `<div class="table-wrap"><table><thead><tr><th>Sumber</th><th>Temuan</th><th>Jenis</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody>${st.data
          .map(
            (d) => `<tr><td>${esc(d.sumber)}${d.ket ? `<br><span class="small muted">${esc(d.ket)}</span>` : ""}</td><td class="pre">${esc(d.temuan)}${d.foto ? `<br>${App.photoTag(d.foto, "Foto bukti: " + d.temuan)}` : ""}</td><td><span class="chip">${esc(typeLabel(d.jenis))}</span></td>
            <td><button type="button" class="btn btn-danger btn-sm" data-action="inq-data-del" data-id="${esc(inv.id)}" data-did="${esc(d.id)}" aria-label="Hapus data ${esc(String(d.temuan).slice(0, 20))}">✕</button></td></tr>`
          )
          .join("")}</tbody></table></div>`
      : `<p class="muted">Belum ada data.</p>`;
    const ok = st.data.length >= MIN_DATA;
    return `<h3>Sumber data yang tersedia</h3><p class="small muted">Gunakan sumber berikut, atau lakukan wawancara/observasi sendiri di lingkungan sekitar.</p>
      <div class="clue-grid">${sources}</div>
      <form class="card" data-handler="inqData" data-form="${k}" data-id="${inv.id}"><h3>Catat data</h3>
        <div class="grid grid-2">
          <div class="field"><label for="dt-sumber">Jenis sumber</label><select id="dt-sumber" name="sumber" required>${D.DATA_SOURCES.map((s) => `<option>${esc(s)}</option>`).join("")}</select></div>
          ${App.input("ket", "Keterangan sumber (opsional)", App.val(k, "ket"), { placeholder: "mis. Ibu, buku catatan peminjaman" })}
        </div>
        ${App.textarea("temuan", "Temuan", App.val(k, "temuan"), { required: true, rows: 2 })}
        <div class="field"><label for="dt-foto">Foto bukti (opsional)</label><span class="hint" id="dt-foto-h">Foto dikecilkan otomatis dan disimpan di perangkat ini. Maksimal ${App.PHOTO_LIMIT} foto per penyelidikan (${photoCount(st)} terpakai). Minta izin sebelum memotret orang.</span>
          <input id="dt-foto" type="file" name="foto" accept="image/*" aria-describedby="dt-foto-h" ${photoCount(st) >= App.PHOTO_LIMIT ? "disabled" : ""}></div>
        <div class="field"><label for="dt-jenis">Temuan ini menunjukkan</label><select id="dt-jenis" name="jenis" required>${D.DATA_TYPES.map((t) => `<option value="${t.value}">${esc(t.label)}</option>`).join("")}</select></div>
        <button class="btn btn-secondary" type="submit">Tambah data</button></form>
      <h3 style="margin-top:18px">Tabel data (${st.data.length})</h3>${rows}
      <div class="alert ${ok ? "alert-ok" : "alert-info"}" style="margin-top:14px"><p>Tahap ini dapat ditandai selesai setelah minimal ${MIN_DATA} data tercatat.</p>
      <div class="row"><button type="button" class="btn" data-action="inq4-done" data-id="${inv.id}" ${ok ? "" : "disabled"}>${st.s4 ? "Pengumpulan data selesai ✓" : "Tandai pengumpulan data selesai"}</button>${st.s4 ? next(inv, 4) : ""}</div></div>`;
  }

  function s5(inv, st) {
    const k = fk(inv.id, 5);
    const x = st.s5 || {};
    const tryAns = st.s5 ? st.s5.answers : st.try5 && st.try5.answers;
    const result = tryAns ? C.scoreMatching(inv.klasifikasi, tryAns) : null;
    const verdict = x.verdict || (st.try5 && st.try5.verdict);
    const status = st.s5
      ? `<div class="alert alert-ok"><p>Klasifikasi tepat dalam ${st.tries5 || 1} percobaan. Keputusan: <span class="chip ${VERDICT[x.verdict][0]}">${VERDICT[x.verdict][1]}</span></p>${next(inv, 5)}</div>`
      : result
        ? `<div class="alert alert-warn" role="status"><p>${result.correct}/${result.total} klasifikasi tepat. Ingat: hak = yang patut diterima, kewajiban = yang harus dilakukan.</p></div>`
        : "";
    return `<h3>Hipotesis yang diuji</h3><div class="locked-answer">${esc(st.s3 ? st.s3.hipotesis : "")}</div>
      ${status}<form data-handler="inq5" data-form="${k}" data-id="${inv.id}" style="margin-top:14px">
      <fieldset><legend>Olah data: kelompokkan setiap pernyataan sebagai hak atau kewajiban</legend>${App.matchingRows("kl", inv.klasifikasi, D.HAK_KEWAJIBAN, tryAns, result, Boolean(st.s5))}</fieldset>
      <fieldset><legend>Berdasarkan data, hipotesismu …</legend>${Object.entries(VERDICT)
        .map(([v, [, label]]) => `<label class="check"><input type="radio" name="verdict" value="${v}" ${verdict === v ? "checked" : ""} required><span>${label}</span></label>`)
        .join("")}</fieldset>
      ${App.textarea("bukti", "Bukti dari tabel data yang mendukung keputusanmu", App.val(k, "bukti", x.bukti), { required: true, rows: 3, hint: "Minimal 8 kata. Sebutkan sumber datanya." })}
      <button class="btn" type="submit">${st.s5 ? "Perbarui" : "Uji hipotesis"}</button></form>`;
  }

  function s6(inv, st) {
    const k = fk(inv.id, 6);
    const x = st.s6 || {};
    const hip = st.s3 ? st.s3.hipotesis : "";
    const kesimpulan = App.val(k, "kesimpulan", x.kesimpulan, hip);
    const done = st.s6
      ? `<div class="alert alert-ok" style="margin-top:14px"><p><strong>Penyelidikan tuntas!</strong> Bandingkan kesimpulanmu dengan contoh kesimpulan berikut.</p>
          <div class="locked-answer">${esc(inv.kesimpulanModel)}</div>
          <div class="row" style="margin-top:10px"><a class="btn" href="#/refleksi">Refleksi & sikap</a><a class="btn btn-secondary" href="#/portofolio">Portofolio</a></div></div>`
      : "";
    return `<h3>Hipotesis (terkunci)</h3><div class="locked-answer">${esc(hip)}</div>
      <form data-handler="inq6" data-form="${k}" data-id="${inv.id}" style="margin-top:14px">
      ${App.textarea("kesimpulan", "Kesimpulan yang menjawab rumusan masalah", kesimpulan, { required: true, rows: 4, hint: "Minimal 15 kata. Kesimpulan disimpan sebagai versi baru; hipotesis tetap utuh." })}
      <h3>Perubahan dari hipotesis</h3><div id="diff-preview">${App.renderDiff(hip, kesimpulan)}</div>
      ${App.textarea("aksi", "Rencana aksi: kewajiban apa yang akan kamu laksanakan?", App.val(k, "aksi", x.aksi), { required: true, rows: 3, placeholder: inv.aksi })}
      ${App.silaChecks("sila", x.sila || [], "Nilai Pancasila yang tercermin dari temuanmu")}
      <button class="btn" type="submit">${st.s6 ? "Perbarui kesimpulan" : "Simpan kesimpulan"}</button></form>${done}${st.s6 ? App.cekBlock("inq", inv, st) : ""}`;
  }

  // ---------- Handler ----------
  function goStage(id, n) {
    App.ui.inqStage[id] = n;
    App.render({ focusSel: "#stage-title" });
  }
  function finish(form, key, data, msg) {
    const st = invState(form.dataset.id);
    st[key] = Object.assign(data, { at: App.now() });
    if (form.dataset.form) App.clearDraft(form.dataset.form);
    App.save();
    App.toast(msg || "Tersimpan.");
    App.render({ focusSel: "#stage-title" });
  }

  App.actions["inq-stage"] = (el) => goStage(el.dataset.id, Number(el.dataset.stage));

  App.forms.inq1 = function (form, fd) {
    const awal = str(fd, "awal");
    const menarik = str(fd, "menarik");
    if (C.wordCount(awal) < 5) return App.toast("Pengetahuan awal minimal 5 kata.", true);
    if (!menarik) return App.toast("Tuliskan bagian fenomena yang menarik.", true);
    finish(form, "s1", { awal, menarik }, "Orientasi tersimpan.");
  };

  App.forms.inq2 = function (form, fd) {
    const inv = findInv(form.dataset.id);
    const st = invState(inv.id);
    const pilihan = str(fd, "pilihan");
    const rumusan = str(fd, "rumusan");
    if (!/\?\s*$/.test(rumusan) || C.wordCount(rumusan) < 5) return App.toast("Rumusan masalah minimal 5 kata dan diakhiri tanda tanya.", true);
    if (st.s2) return finish(form, "s2", Object.assign(st.s2, { rumusan }), "Rumusan diperbarui.");
    const opt = inv.rumusanOpsi.find((o) => o.id === pilihan);
    if (!opt) return App.toast("Pilih salah satu rumusan masalah.", true);
    st.rumusanTries.push(pilihan);
    if (opt.kategori === "baik") {
      finish(form, "s2", { pilihan, rumusan, firstCorrect: st.rumusanTries.length === 1 }, "Tepat! Rumusan masalah tersimpan.");
      return;
    }
    App.setDraft(form.dataset.form, "rumusan", rumusan);
    App.save();
    App.toast(opt.kategori === "kurang" ? "Kurang tepat. Baca umpan baliknya." : "Belum tepat. Baca umpan baliknya.", true);
    App.render({ focusSel: "#stage-title" });
  };

  App.forms.inq3 = function (form, fd) {
    const id = form.dataset.id;
    const st = invState(id);
    if (st.s3) return App.toast("Hipotesis sudah terkunci.", true);
    const hipotesis = str(fd, "hipotesis");
    if (C.wordCount(hipotesis) < 8) return App.toast("Hipotesis minimal 8 kata.", true);
    if (!window.confirm("Hipotesis akan dikunci permanen dan tidak dapat diubah. Kirim sekarang?")) return;
    st.s3 = { hipotesis, at: App.now() };
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Hipotesis tersimpan dan dikunci.");
    goStage(id, 4);
  };

  App.forms.inqData = async function (form, fd) {
    const sumber = str(fd, "sumber");
    const temuan = str(fd, "temuan");
    const jenis = str(fd, "jenis");
    if (!D.DATA_SOURCES.includes(sumber) || !D.DATA_TYPES.some((t) => t.value === jenis)) return App.toast("Pilih jenis sumber dan jenis temuan.", true);
    if (C.wordCount(temuan) < 3) return App.toast("Temuan minimal 3 kata.", true);
    const st = invState(form.dataset.id);
    const file = fd.get("foto");
    let foto = null;
    if (file && file.size) {
      if (photoCount(st) >= App.PHOTO_LIMIT) return App.toast(`Batas ${App.PHOTO_LIMIT} foto per penyelidikan sudah tercapai.`, true);
      // Kunci form selama kompresi agar isian berikutnya tidak terhapus saat halaman dirender ulang.
      const fields = form.querySelectorAll("input, select, textarea, button");
      fields.forEach((el) => (el.disabled = true));
      form.setAttribute("aria-busy", "true");
      try {
        foto = await App.compressImage(file);
      } catch (err) {
        fields.forEach((el) => (el.disabled = false));
        form.removeAttribute("aria-busy");
        return App.toast(err.message, true);
      }
    }
    st.data.push(Object.assign({ id: C.uid("d"), sumber, ket: str(fd, "ket"), temuan, jenis, at: App.now() }, foto ? { foto } : {}));
    App.clearDraft(form.dataset.form);
    App.save();
    if (App.storageBytes() > App.STORAGE_WARN) App.toast("Data ditambahkan. Penyimpanan browser hampir penuh: ekspor portofolio sebagai cadangan.", true);
    else App.toast(foto ? "Data dan foto ditambahkan." : "Data ditambahkan.");
    App.render({ focusSel: "#dt-sumber" });
  };

  App.actions["inq-data-del"] = (el) => {
    if (!window.confirm("Hapus data ini?")) return;
    const st = invState(el.dataset.id);
    st.data = st.data.filter((d) => d.id !== el.dataset.did);
    App.save();
    App.render();
  };

  App.actions["inq4-done"] = (el) => {
    const st = invState(el.dataset.id);
    if (st.data.length < MIN_DATA) return App.toast(`Catat minimal ${MIN_DATA} data.`, true);
    st.s4 = { jumlah: st.data.length, sumber: Array.from(new Set(st.data.map((d) => d.sumber))), at: App.now() };
    App.save();
    App.toast("Pengumpulan data ditandai selesai.");
    goStage(el.dataset.id, 5);
  };

  App.forms.inq5 = function (form, fd) {
    const inv = findInv(form.dataset.id);
    const st = invState(inv.id);
    const verdict = str(fd, "verdict");
    const bukti = str(fd, "bukti");
    if (!VERDICT[verdict]) return App.toast("Pilih keputusan atas hipotesismu.", true);
    if (C.wordCount(bukti) < 8) return App.toast("Bukti minimal 8 kata.", true);
    if (st.s5) return finish(form, "s5", Object.assign(st.s5, { verdict, bukti }), "Pengujian diperbarui.");
    const answers = {};
    inv.klasifikasi.forEach((it) => (answers[it.id] = str(fd, it.id)));
    const r = C.scoreMatching(inv.klasifikasi, answers);
    if (!r.complete) return App.toast("Kelompokkan semua pernyataan terlebih dahulu.", true);
    st.tries5 = (st.tries5 || 0) + 1;
    if (r.allCorrect) {
      delete st.try5;
      finish(form, "s5", { answers, verdict, bukti, firstCorrect: st.tries5 === 1 }, "Hipotesis selesai diuji.");
      return;
    }
    st.try5 = { answers, verdict, at: App.now() };
    App.setDraft(form.dataset.form, "bukti", bukti);
    App.save();
    App.toast(`${r.correct}/${r.total} klasifikasi tepat. Perbaiki yang ditandai.`, true);
    App.render({ focusSel: "#stage-title" });
  };

  App.forms.inq6 = function (form, fd) {
    const st = invState(form.dataset.id);
    const kesimpulan = str(fd, "kesimpulan");
    const aksi = str(fd, "aksi");
    const sila = fd.getAll("sila").map(Number);
    if (C.wordCount(kesimpulan) < 15) return App.toast("Kesimpulan minimal 15 kata.", true);
    if (C.wordCount(aksi) < 5) return App.toast("Rencana aksi minimal 5 kata.", true);
    if (!sila.length) return App.toast("Pilih minimal satu sila.", true);
    const first = !st.s6;
    finish(form, "s6", { kesimpulan, aksi, sila, diff: C.summarizeDiff(C.diffWords(st.s3.hipotesis, kesimpulan)) }, "Kesimpulan tersimpan. Penyelidikan tuntas!");
    if (first) App.celebrate();
  };

  App.draftHooks.inq6 = function (form, el) {
    if (el.name !== "kesimpulan") return;
    const st = App.state.inq[form.dataset.id];
    const box = document.getElementById("diff-preview");
    if (st && st.s3 && box) box.innerHTML = App.renderDiff(st.s3.hipotesis, el.value);
  };
})();
