/* Portofolio mahasiswa: ringkasan, rincian, ekspor/impor, dan umpan balik dosen. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;

  const block = (label, text) => `<p class="small muted" style="margin:8px 0 2px">${esc(label)}</p><div class="locked-answer">${esc(text || "-")}</div>`;

  // ---------- Tampilan baca-saja (mahasiswa & dosen) ----------
  const verdictChip = (map, v) => (map[v] ? `<span class="chip ${map[v][0]}">${map[v][1]}</span>` : "");

  App.viewDisc = function (s) {
    const parts = App.missions(s).filter((m) => s.disc[m.id] && (s.disc[m.id].s1 || s.disc[m.id].s2)).map((m) => {
      const st = s.disc[m.id];
      const n = C.countDone(App.stagesDone(st), 6);
      const optLabel = (v) => (m.matching.options.find((o) => o.value === String(v)) || { label: v || "-" }).label;
      return `<details><summary>${esc(m.judul)} — ${n}/6 tahap</summary>
        ${st.s1 ? `<h4>1. Stimulasi <span class="muted small">(${C.formatDate(st.s1.at)})</span></h4>${block("Pengamatan", st.s1.pengamatan)}${st.s1.penasaran ? block("Hal yang membuat penasaran", st.s1.penasaran) : ""}` : ""}
        ${st.s2 ? `<h4>2. Identifikasi masalah</h4>${block("Pertanyaan", st.s2.pertanyaan.join("\n"))}${block("Dugaan sementara (terkunci)", st.s2.dugaan)}` : ""}
        ${st.s3 ? `<h4>3. Pengumpulan data</h4><p class="small">Petunjuk dibuka: ${(st.opened || []).length}/${m.clues.length}</p>${block("Catatan data", st.s3.catatan)}` : ""}
        ${st.s4 ? `<h4>4. Pengolahan data</h4><p class="small">Percobaan: ${st.tries4 || 1} · ${st.s4.firstCorrect ? '<span class="chip ok">Tepat pada percobaan pertama</span>' : '<span class="chip warn">Tepat setelah beberapa percobaan</span>'}</p>
          <ul class="small">${m.matching.items.map((it) => `<li>${esc(it.teks)} → ${esc(optLabel(st.s4.answers[it.id]))}</li>`).join("")}</ul>${block("Pola yang ditemukan", st.s4.pola)}` : ""}
        ${st.s5 ? `<h4>5. Pembuktian</h4><p>${verdictChip(App.DISC_VERDICT, st.s5.verdict)}</p><p class="small muted">Revisi dibandingkan dugaan awal:</p>${App.renderDiff(st.s2.dugaan, st.s5.revisi)}${block("Bukti", st.s5.bukti)}` : ""}
        ${st.s6 ? `<h4>6. Generalisasi</h4>${block("Kesimpulan", st.s6.kesimpulan)}<p class="small">Cek konsep: ${(st.s6.konsep || []).length}/${m.konsep.length}</p>` : ""}
        ${st.cek ? `<p class="small"><strong>Cek pemahaman:</strong> ${esc(st.cek.correct)}/${esc(st.cek.total)} (${esc(st.cek.tries)} percobaan)</p>` : ""}
      </details>`;
    });
    return parts.join("") || `<p class="muted">Belum ada misi penemuan yang dikerjakan.</p>`;
  };

  App.viewInq = function (s) {
    const parts = App.investigations(s).filter((inv) => {
      const st = s.inq[inv.id];
      return st && (st.s1 || (st.data && st.data.length));
    }).map((inv) => {
      const st = Object.assign({ data: [], rumusanTries: [] }, s.inq[inv.id]);
      const n = C.countDone(App.stagesDone(st), 6);
      const opt = st.s2 && inv.rumusanOpsi.find((o) => o.id === st.s2.pilihan);
      return `<details><summary>${esc(inv.judul)} (${esc(inv.lingkungan)}) — ${n}/6 tahap</summary>
        ${st.s1 ? `<h4>1. Orientasi</h4>${block("Pengetahuan awal", st.s1.awal)}${block("Bagian yang menarik", st.s1.menarik)}` : ""}
        ${st.s2 ? `<h4>2. Rumusan masalah</h4><p class="small">Percobaan memilih: ${st.rumusanTries.length}${opt ? " · Pilihan tepat: " + esc(opt.teks) : ""}</p>${block("Rumusan kelompok", st.s2.rumusan)}` : ""}
        ${st.s3 ? `<h4>3. Hipotesis (terkunci)</h4>${block("Hipotesis", st.s3.hipotesis)}` : ""}
        ${st.data.length ? `<h4>4. Data (${st.data.length})</h4><div class="table-wrap"><table><thead><tr><th>Sumber</th><th>Temuan</th><th>Jenis</th></tr></thead><tbody>${st.data
          .map((d) => `<tr><td>${esc(d.sumber)}${d.ket ? " — " + esc(d.ket) : ""}</td><td class="pre">${esc(d.temuan)}${d.foto ? `<br>${App.photoTag(d.foto, "Foto bukti: " + d.temuan)}` : d.fotoAda ? '<br><span class="small muted">📷 Ada foto (tidak disimpan di perangkat dosen; impor ulang berkas untuk melihatnya)</span>' : ""}</td><td>${esc(d.jenis)}</td></tr>`)
          .join("")}</tbody></table></div>` : ""}
        ${st.s5 ? `<h4>5. Uji hipotesis</h4><p>${verdictChip(App.INQ_VERDICT, st.s5.verdict)} <span class="small muted">· klasifikasi tepat dalam ${esc(st.tries5 || 1)} percobaan</span></p>${block("Bukti", st.s5.bukti)}` : ""}
        ${st.s6 ? `<h4>6. Kesimpulan</h4><p class="small muted">Kesimpulan dibandingkan hipotesis:</p>${App.renderDiff(st.s3.hipotesis, st.s6.kesimpulan)}${block("Rencana aksi", st.s6.aksi)}<p>${App.silaChips(st.s6.sila)}</p>` : ""}
        ${st.cek ? `<p class="small"><strong>Cek pemahaman:</strong> ${esc(st.cek.correct)}/${esc(st.cek.total)} (${esc(st.cek.tries)} percobaan)</p>` : ""}
      </details>`;
    });
    return parts.join("") || `<p class="muted">Belum ada penyelidikan yang dikerjakan.</p>`;
  };

  App.viewQuiz = function (s) {
    const a = s.quiz.attempts || [];
    if (!a.length) return `<p class="muted">Belum ada percobaan kuis.</p>`;
    return `<div class="table-wrap"><table><thead><tr><th>#</th><th>Waktu</th><th>Benar</th><th>Nilai</th></tr></thead><tbody>${a
      .map((x, i) => `<tr><td>${i + 1}</td><td>${C.formatDate(x.at)}</td><td>${esc(x.correct)}/${esc(x.total)}</td><td>${esc(x.score)}</td></tr>`)
      .join("")}</tbody></table></div>`;
  };

  App.viewRefleksi = function (s) {
    const ans = s.refleksi.answers || {};
    const ref = D.REFLECTION.map((r) => block(r.label, ans[r.id])).join("");
    return `<h3>Refleksi</h3>${ref}<h3 style="margin-top:16px">Penilaian diri</h3>${App.attitudeResult(s.sikap.self) || '<p class="muted">Belum lengkap.</p>'}
      <h3 style="margin-top:16px">Penilaian antarteman (diberikan)</h3>${App.peerTable(s.sikap.peers || [], false)}`;
  };

  // ---------- Halaman portofolio ----------
  App.pages.portofolio = function () {
    const s = App.state;
    const sum = App.summary(s);
    const p = s.profile;
    const fb = s.feedback;
    const fbHtml = fb
      ? `<section class="card accent"><h2>Umpan balik dosen</h2><p class="small muted">Diterima ${C.formatDate(fb.at)}</p>
        <div class="grid grid-3"><div><p class="muted small">Nilai Discovery</p><p class="stat">${fb.disc && fb.disc.score !== null ? esc(fb.disc.score) : "–"}</p></div>
        <div><p class="muted small">Nilai Inquiry</p><p class="stat">${fb.inq && fb.inq.score !== null ? esc(fb.inq.score) : "–"}</p></div>
        <div><p class="muted small">Nilai akhir</p><p class="stat">${fb.nilaiAkhir !== null && fb.nilaiAkhir !== undefined ? esc(fb.nilaiAkhir) + " (" + esc(fb.huruf) + ")" : "–"}</p></div></div>
        ${fb.catatan ? block("Catatan dosen", fb.catatan) : ""}</section>`
      : "";
    return `<div class="page-head"><h1>Portofolio</h1><p>Ringkasan seluruh kegiatan. Ekspor berkas portofolio (.json) untuk dikirim ke dosen, lalu impor berkas umpan balik dari dosen.</p></div>${App.iosStorageNote()}
      <div class="grid grid-2">
        <section class="card"><h2>Identitas</h2>${
          p.nama && p.nim
            ? `<p><strong>${esc(p.nama)}</strong><br>NIM ${esc(p.nim)}${p.kelas ? " · " + esc(p.kelas) : ""}${p.prodi ? " · " + esc(p.prodi) : ""}</p>`
            : `<p class="alert alert-warn">Identitas belum diisi. Lengkapi di <a href="#/pengaturan">Pengaturan</a> sebelum mengekspor.</p>`
        }
          <div class="row"><button type="button" class="btn" data-action="export-portfolio">⬇️ Ekspor portofolio</button>
          <label class="btn btn-secondary">⬆️ Impor umpan balik dosen<input type="file" accept=".json,application/json" data-change="import-feedback" class="sr-only"></label></div>
          <details style="margin-top:14px"><summary>Cadangan & pemulihan</summary>
            <p class="small">Berkas portofolio juga berfungsi sebagai cadangan. Impor untuk memulihkan data di perangkat lain.</p>
            <div class="row"><label class="btn btn-ghost btn-sm">Pulihkan dari berkas<input type="file" accept=".json,application/json" data-change="import-portfolio" class="sr-only"></label>
            <button type="button" class="btn btn-danger btn-sm" data-action="reset-all">Hapus semua data saya</button></div></details>
        </section>
        <section class="card"><h2>Ringkasan</h2>
          <p>Discovery: <strong>${sum.discDone}/${sum.discTotal}</strong> tahap · ${sum.missionsComplete} misi tuntas</p>${App.progressBar(sum.discDone, sum.discTotal, "Discovery")}
          <p style="margin-top:10px">Inquiry: <strong>${sum.inqDone}/${sum.inqTotal}</strong> tahap · ${sum.invComplete} penyelidikan tuntas</p>${App.progressBar(sum.inqDone, sum.inqTotal, "Inquiry")}
          <p style="margin-top:10px">Kuis terbaik: <strong>${sum.quizBest === null ? "–" : sum.quizBest}</strong> (${sum.quizCount} percobaan)</p>
          <p>Refleksi: <strong>${sum.refFilled}/${D.REFLECTION.length}</strong> · Penilaian diri: <strong>${sum.attitude.complete ? sum.attitude.overall : "belum lengkap"}</strong> · Antarteman: <strong>${sum.peers}</strong></p>
        </section>
      </div>
      ${fbHtml ? `<div style="margin-top:16px">${fbHtml}</div>` : ""}
      <h2 style="margin-top:24px">Lencana (${App.badges(s).filter((b) => b.ok).length}/${App.badges(s).length})</h2>${App.badgeGrid(App.badges(s))}
      <h2 style="margin-top:24px">Rincian</h2>
      <section class="card stack"><h3>Misi penemuan (Discovery)</h3>${App.viewDisc(s)}</section>
      <section class="card stack" style="margin-top:16px"><h3>Penyelidikan (Inquiry)</h3>${App.viewInq(s)}</section>
      <section class="card stack" style="margin-top:16px"><h3>Kuis</h3>${App.viewQuiz(s)}</section>
      <section class="card stack" style="margin-top:16px">${App.viewRefleksi(s)}</section>`;
  };

  App.actions["export-portfolio"] = function () {
    const s = App.state;
    if (!s.profile.nama || !s.profile.nim) {
      App.toast("Isi nama dan NIM terlebih dahulu.", true);
      location.hash = "#/pengaturan";
      return;
    }
    const data = JSON.parse(JSON.stringify(s));
    delete data.drafts;
    delete data.settings;
    const out = C.seal({ app: C.APP_ID, type: "portfolio", version: C.SCHEMA_VERSION, exportedAt: App.now(), data });
    App.download(`portofolio-${App.slug(s.profile.nim)}-${App.slug(s.profile.nama)}.json`, JSON.stringify(out, null, 2), "application/json");
    App.toast("Portofolio diekspor. Kirim berkas ini ke dosen.");
  };

  async function readJSONFile(el) {
    const file = el.files && el.files[0];
    el.value = "";
    if (!file) return null;
    try {
      return JSON.parse(await App.readFile(file));
    } catch {
      App.toast("Berkas tidak dapat dibaca sebagai JSON.", true);
      return null;
    }
  }

  App.changes["import-feedback"] = async function (el) {
    const obj = await readJSONFile(el);
    if (!obj) return;
    const v = C.validateFeedback(obj, App.state.profile.nim);
    if (!v.ok) return App.toast(v.reason, true);
    const sealStatus = C.checkSeal(obj);
    if (sealStatus === "berubah") return App.toast("Berkas umpan balik tidak utuh (telah diubah setelah diekspor dosen). Minta berkas asli dari dosen.", true);
    App.state.feedback = obj;
    App.save();
    App.toast(sealStatus === "tanpa" ? "Umpan balik diterima (berkas versi lama tanpa segel)." : "Umpan balik dosen diterima.");
    App.render();
  };

  App.changes["import-portfolio"] = async function (el) {
    const obj = await readJSONFile(el);
    if (!obj) return;
    const v = C.validatePortfolio(obj);
    if (!v.ok) return App.toast(v.reason, true);
    if (!window.confirm(`Pulihkan portofolio milik ${obj.data.profile.nama || obj.data.profile.nim}? Data di perangkat ini akan diganti.`)) return;
    const sealStatus = C.checkSeal(obj);
    const settings = App.state.settings;
    App.state = App.mergeState(obj.data);
    App.state.settings = settings;
    // Jejak ini ikut terekspor sehingga dosen tahu portofolio pernah dipulihkan dari berkas yang diubah.
    if (sealStatus === "berubah") App.state.integritas = { status: sealStatus, at: App.now() };
    App.save();
    App.toast(sealStatus === "berubah" ? "Portofolio dipulihkan, tetapi berkasnya telah diubah. Catatan ini akan terlihat oleh dosen." : "Portofolio dipulihkan.", sealStatus === "berubah");
    App.render();
  };

  App.actions["reset-all"] = function () {
    if (!window.confirm("Hapus semua data belajar Anda di perangkat ini? Tindakan ini tidak dapat dibatalkan.")) return;
    App.resetState();
    App.ui.discStage = {};
    App.ui.inqStage = {};
    App.ui.quiz = null;
    App.toast("Semua data dihapus.");
    App.render();
  };
})();
