/* Mode dosen: impor portofolio, penilaian rubrik berbobot, rekap CSV, dan umpan balik. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;

  const gradeOf = (nim) => (App.dosen.grades[nim] = App.dosen.grades[nim] || { disc: {}, inq: {}, catatan: "" });

  const SEAL = { utuh: ["ok", "✓ Berkas utuh"], berubah: ["warn", "⚠ Berkas diubah setelah diekspor"], tanpa: ["", "Tanpa segel"] };
  App.sealChip = function (stu) {
    const st = SEAL[stu.seal] || SEAL.tanpa;
    const ig = stu.data && stu.data.integritas && stu.data.integritas.status === "berubah" ? stu.data.integritas : null;
    return `<span class="chip ${st[0]}" title="Penanda keaslian berkas">${st[1]}</span>${ig ? ` <span class="chip warn" title="${esc(C.formatDate(ig.at))}">⚠ Pernah dipulihkan dari berkas tidak utuh</span>` : ""}`;
  };

  App.scoresFor = function (nim) {
    const stu = App.dosen.students[nim];
    const g = App.dosen.grades[nim] || { disc: {}, inq: {} };
    const disc = C.scoreRubric(D.RUBRIC_DISC, g.disc || {});
    const inq = C.scoreRubric(D.RUBRIC_INQ, g.inq || {});
    const sum = App.summary(App.mergeState(stu.data));
    const parts = { disc: disc.ok ? disc.score : null, inq: inq.ok ? inq.score : null, kuis: sum.quizBest };
    const akhir = C.finalScore(parts, D.FINAL_WEIGHTS);
    return { parts, akhir, huruf: C.letterGrade(akhir), sum };
  };

  // ---------- Analitik kelas ----------
  const pct = (x) => (x === null || x === undefined ? "–" : Math.round(x * 100) + "%");
  const avg = (xs) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : null);
  const bar = (v, max, label) => `<div style="min-width:140px">${App.progressBar(v === null ? 0 : v, max, label)}</div>`;

  function rubricAverages(kind, rubric, nims) {
    return rubric.map((c) => {
      const vals = nims.map((n) => (App.dosen.grades[n] || {})[kind]).filter(Boolean).map((g) => g[c.id]).filter((v) => v !== undefined && v !== null).map(Number);
      return { c, n: vals.length, avg: avg(vals) };
    });
  }

  App.classAnalytics = function () {
    const entries = Object.entries(App.dosen.students);
    const nims = entries.map(([n]) => n);
    const states = entries.map(([, stu]) => App.mergeState(stu.data));
    const results = nims.map((n) => App.scoresFor(n));
    const finals = results.map((r) => r.akhir).filter((v) => v !== null);
    const grades = ["A", "B", "C", "D", "E"].map((h) => ({ h, n: results.filter((r) => r.akhir !== null && r.huruf === h).length }));
    const best = states
      .map((s) => (s.quiz.attempts || []).slice().sort((a, b) => b.score - a.score)[0])
      .filter(Boolean);
    const items = C.itemAnalysis(D.QUIZ, best);
    const stages = (list, key) => C.stageDistribution(list.map((x) => x.id), states.map((s) => s[key]), 6).map((d, i) => Object.assign(d, { judul: list[i].judul }));
    const dims = D.DIMENSIONS.map((d) => {
      const vals = states.map((s) => C.attitudeScore(D.ATTITUDE, D.DIMENSIONS, s.sikap.self)).filter((a) => a.complete).map((a) => a.dimensions.find((x) => x.id === d.id).score);
      return { d, n: vals.length, avg: avg(vals) };
    });
    return {
      count: nims.length,
      finalAvg: avg(finals),
      graded: finals.length,
      grades,
      rubDisc: rubricAverages("disc", D.RUBRIC_DISC, nims),
      rubInq: rubricAverages("inq", D.RUBRIC_INQ, nims),
      items,
      quizTakers: best.length,
      discStages: stages(D.MISSIONS, "disc"),
      inqStages: stages(D.INVESTIGATIONS, "inq"),
      dims,
    };
  };

  function analyticsView() {
    const a = App.classAnalytics();
    if (!a.count) return `<p class="muted">Impor portofolio mahasiswa terlebih dahulu untuk melihat analitik kelas.</p>`;
    const rubTable = (rows, title) => `<h3>${title}</h3><div class="table-wrap"><table><thead><tr><th>Kriteria</th><th>Dinilai</th><th>Rata-rata (0–4)</th><th>Capaian</th></tr></thead><tbody>${rows
      .map((r) => `<tr><td>${esc(r.c.judul)}</td><td>${r.n}</td><td>${r.avg === null ? "–" : r.avg.toFixed(2)}</td><td>${bar(r.avg, 4, r.c.judul)}</td></tr>`)
      .join("")}</tbody></table></div>`;
    const kat = (p) => (p === null ? "–" : p < 0.3 ? '<span class="chip warn">Sukar</span>' : p <= 0.7 ? '<span class="chip info">Sedang</span>' : '<span class="chip ok">Mudah</span>');
    const qById = (id) => D.QUIZ.find((q) => q.id === id);
    const itemRows = a.items
      .filter((it) => it.n > 0)
      .slice(0, 10)
      .map((it) => {
        const q = qById(it.id);
        return `<tr><td>${esc(it.id)}</td><td class="small">${esc(q.soal)}</td><td><span class="chip">${esc(q.level)}</span></td><td>${it.correct}/${it.n}</td><td>${pct(it.p)} ${kat(it.p)}</td></tr>`;
      })
      .join("");
    const stageTable = (rows, title) => `<h3>${title}</h3><div class="table-wrap"><table><thead><tr><th>Kegiatan</th><th>Memulai</th>${[0, 1, 2, 3, 4, 5, 6]
      .map((n) => `<th title="Jumlah tahap selesai">${n === 6 ? "Tuntas" : n + " tahap"}</th>`)
      .join("")}</tr></thead><tbody>${rows
      .map((r) => `<tr><td>${esc(r.judul)}</td><td>${r.started}</td>${r.counts.map((c, i) => `<td${c && i < 6 ? ' style="background:var(--warn-soft)"' : ""}>${c}</td>`).join("")}</tr>`)
      .join("")}</tbody></table></div>`;
    return `<div class="grid grid-3">
        <div class="card"><p class="muted small">Mahasiswa</p><p class="stat">${a.count}</p><p class="small muted">${a.graded} sudah bernilai akhir</p></div>
        <div class="card"><p class="muted small">Rata-rata nilai akhir</p><p class="stat">${a.finalAvg === null ? "–" : a.finalAvg}</p></div>
        <div class="card"><p class="muted small">Sebaran huruf</p>${a.grades.map((g) => `<div class="row-between small"><span>${g.h}</span><span>${g.n}</span></div>${bar(g.n, Math.max(1, a.graded), "Huruf " + g.h)}`).join("")}</div>
      </div>
      <section style="margin-top:20px">${rubTable(a.rubDisc, "Rata-rata rubrik Discovery")}</section>
      <section style="margin-top:20px">${rubTable(a.rubInq, "Rata-rata rubrik Inquiry")}</section>
      <section style="margin-top:20px"><h3>Analisis butir kuis</h3>
        <p class="small muted">Berdasarkan percobaan terbaik ${a.quizTakers} mahasiswa. Indeks kesukaran p = proporsi benar (sukar &lt; 30%, mudah &gt; 70%). Ditampilkan 10 butir tersukar.</p>
        ${itemRows ? `<div class="table-wrap"><table><thead><tr><th>Butir</th><th>Soal</th><th>Level</th><th>Benar</th><th>p</th></tr></thead><tbody>${itemRows}</tbody></table></div>` : '<p class="muted">Belum ada data kuis.</p>'}</section>
      <section style="margin-top:20px">${stageTable(a.discStages, "Sebaran tahap: misi Discovery")}<p class="small muted">Sel berwarna menandai mahasiswa yang berhenti sebelum tuntas.</p></section>
      <section style="margin-top:20px">${stageTable(a.inqStages, "Sebaran tahap: penyelidikan Inquiry")}</section>
      <section style="margin-top:20px"><h3>Rata-rata penilaian diri per dimensi</h3><div class="table-wrap"><table><thead><tr><th>Dimensi</th><th>Mengisi</th><th>Skor</th><th>Capaian</th></tr></thead><tbody>${a.dims
        .map((r) => `<tr><td>${esc(r.d.label)}</td><td>${r.n}</td><td>${r.avg === null ? "–" : r.avg}</td><td>${bar(r.avg, 100, r.d.label)}</td></tr>`)
        .join("")}</tbody></table></div></section>`;
  }

  App.actions["dosen-list-tab"] = (el) => {
    App.ui.dosenListTab = el.dataset.tab;
    App.render({ focusSel: "#dltab-" + el.dataset.tab });
  };

  App.pages.dosen = function (nim) {
    if (nim) return detail(nim);
    const list = Object.entries(App.dosen.students).sort((a, b) => String(a[1].data.profile.nama).localeCompare(String(b[1].data.profile.nama)));
    const fmt = (v) => (v === null || v === undefined ? "–" : v);
    const rows = list
      .map(([id, stu]) => {
        const p = stu.data.profile;
        let r;
        try {
          r = App.scoresFor(id);
        } catch {
          return `<tr><td colspan="9">${esc(p.nama || id)} — <span class="chip warn">data rusak</span></td><td><button type="button" class="btn btn-danger btn-sm" data-action="dosen-del" data-nim="${esc(id)}" aria-label="Hapus ${esc(p.nama || id)}">✕</button></td></tr>`;
        }
        return `<tr><td><a href="#/dosen/${encodeURIComponent(id)}">${esc(p.nama || "(tanpa nama)")}</a><br>${App.sealChip(stu)}</td><td>${esc(id)}</td><td>${esc(p.kelas || "-")}</td>
          <td>${r.sum.discDone}/${r.sum.discTotal}</td><td>${r.sum.inqDone}/${r.sum.inqTotal}</td><td>${fmt(r.sum.quizBest)}</td><td>${fmt(r.parts.disc)}</td><td>${fmt(r.parts.inq)}</td>
          <td><strong>${fmt(r.akhir)}</strong> ${r.akhir !== null ? `<span class="chip ok">${r.huruf}</span>` : ""}</td>
          <td><div class="row"><a class="btn btn-sm" href="#/dosen/${encodeURIComponent(id)}">Nilai</a><button type="button" class="btn btn-danger btn-sm" data-action="dosen-del" data-nim="${esc(id)}" aria-label="Hapus ${esc(p.nama)}">✕</button></div></td></tr>`;
      })
      .join("");
    const w = D.FINAL_WEIGHTS;
    return `<div class="page-head"><h1>Mode Dosen</h1>
      <p>Impor berkas portofolio (.json) dari mahasiswa, nilai dengan rubrik analitik 0–4 berbobot, lalu ekspor rekap dan umpan balik.</p></div>
      <p class="alert alert-warn small">Mode ini tidak memakai akun/login: data impor dan nilai tersimpan hanya di browser perangkat ini. Gunakan perangkat pribadi dosen dan ekspor rekap secara berkala.</p>
      <div class="card"><div class="row-between"><div class="row">
        <label class="btn">⬆️ Impor portofolio mahasiswa<input type="file" accept=".json,application/json" multiple data-change="dosen-import" class="sr-only"></label>
        <button type="button" class="btn btn-secondary" data-action="dosen-csv" ${list.length ? "" : "disabled"}>⬇️ Ekspor rekap (CSV)</button></div>
        <span class="small muted">Nilai akhir = ${w.disc * 100}% Discovery + ${w.inq * 100}% Inquiry + ${w.kuis * 100}% kuis terbaik</span></div></div>
      <p class="small muted" style="margin-top:10px">Penanda keaslian (✓/⚠) hanya mendeteksi perubahan berkas biasa setelah diekspor; ini bukan pengaman mutlak karena tidak ada server.</p>
      <div class="tabs" role="tablist" aria-label="Tampilan dosen" style="margin-top:16px">${[["daftar", "Daftar mahasiswa"], ["analitik", "Analitik kelas"]]
        .map(([k, l]) => `<button type="button" role="tab" id="dltab-${k}" aria-selected="${(App.ui.dosenListTab || "daftar") === k}" aria-controls="dosen-list-panel" data-action="dosen-list-tab" data-tab="${k}">${l}</button>`)
        .join("")}</div>
      <section id="dosen-list-panel" role="tabpanel" aria-labelledby="dltab-${App.ui.dosenListTab || "daftar"}">${App.ui.dosenListTab === "analitik" ? analyticsView() : `
      <h2>Mahasiswa (${list.length})</h2>
      ${list.length ? `<div class="table-wrap"><table><thead><tr><th>Nama</th><th>NIM</th><th>Kelas</th><th>Discovery</th><th>Inquiry</th><th>Kuis</th><th>Nilai Discovery</th><th>Nilai Inquiry</th><th>Akhir</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="muted">Belum ada portofolio yang diimpor.</p>`}`}</section>`;
  };

  function rubricTable(kind, rubric, selected, nim) {
    return `<div class="table-wrap"><table class="rubric"><thead><tr><th style="min-width:200px">Kriteria (bobot)</th>${rubric[0].levels.map((l) => `<th>${l.score} — ${esc(l.label)}</th>`).join("")}</tr></thead><tbody>${rubric
      .map(
        (c) => `<tr><td><strong>${esc(c.judul)}</strong> <span class="chip">×${c.weight}</span><br><span class="small muted">${esc(c.fokus)}</span></td>${c.levels
          .map((l) => {
            const id = `rb-${kind}-${c.id}-${l.score}`;
            const sel = Number(selected[c.id]) === l.score && selected[c.id] !== undefined;
            return `<td class="${sel ? "sel" : ""}"><label for="${id}"><input type="radio" id="${id}" name="${kind}-${c.id}" value="${l.score}" ${sel ? "checked" : ""} data-change="rubric" data-kind="${kind}" data-crit="${c.id}" data-nim="${esc(nim)}"> ${esc(l.descriptor)}</label></td>`;
          })
          .join("")}</tr>`
      )
      .join("")}</tbody></table></div>`;
  }

  const TABS = { penilaian: "Penilaian", disc: "Misi Discovery", inq: "Penyelidikan Inquiry", kuis: "Kuis", refleksi: "Refleksi & sikap" };

  function detail(nim) {
    const stu = App.dosen.students[nim];
    if (!stu) return `<p class="alert alert-warn">Mahasiswa dengan NIM ${esc(nim)} belum diimpor. <a href="#/dosen">Kembali</a></p>`;
    const s = App.mergeState(App.dosenFull[nim] || stu.data);
    const p = s.profile;
    const g = gradeOf(nim);
    const r = App.scoresFor(nim);
    const tab = TABS[App.ui.dosenTab] ? App.ui.dosenTab : "penilaian";
    const fmt = (v) => (v === null ? "–" : v);
    let body;
    if (tab === "penilaian") {
      g.disc = g.disc || {};
      g.inq = g.inq || {};
      const discCheck = C.scoreRubric(D.RUBRIC_DISC, g.disc);
      const inqCheck = C.scoreRubric(D.RUBRIC_INQ, g.inq);
      body = `<div class="grid grid-3">
          <div class="card"><p class="muted small">Nilai Discovery</p><p class="stat">${fmt(r.parts.disc)}</p><p class="small muted">${discCheck.ok ? "Rubrik lengkap" : Object.keys(g.disc).length + "/" + D.RUBRIC_DISC.length + " kriteria"}</p></div>
          <div class="card"><p class="muted small">Nilai Inquiry</p><p class="stat">${fmt(r.parts.inq)}</p><p class="small muted">${inqCheck.ok ? "Rubrik lengkap" : Object.keys(g.inq).length + "/" + D.RUBRIC_INQ.length + " kriteria"}</p></div>
          <div class="card"><p class="muted small">Nilai akhir</p><p class="stat">${fmt(r.akhir)} ${r.akhir !== null ? `<span class="chip ok">${r.huruf}</span>` : ""}</p><p class="small muted">Kuis terbaik: ${fmt(r.sum.quizBest)}</p></div></div>
        <div class="alert alert-info small" style="margin-top:14px"><strong>Keterlaksanaan sintaks:</strong> Discovery ${r.sum.discDone}/${r.sum.discTotal} tahap (${r.sum.missionsComplete} misi tuntas) · Inquiry ${r.sum.inqDone}/${r.sum.inqTotal} tahap (${r.sum.invComplete} penyelidikan tuntas). Sistem hanya mencatat kelengkapan proses; mutu dinilai dosen melalui rubrik.</div>
        <h3 style="margin-top:16px">Rubrik Discovery</h3>${rubricTable("disc", D.RUBRIC_DISC, g.disc, nim)}
        <h3 style="margin-top:16px">Rubrik Inquiry</h3>${rubricTable("inq", D.RUBRIC_INQ, g.inq, nim)}
        <form data-handler="dosen-catatan" data-nim="${esc(nim)}" style="margin-top:16px">${App.textarea("catatan", "Catatan/umpan balik untuk mahasiswa", g.catatan, { rows: 4, readonly: false })}
        <div class="row"><button class="btn" type="submit">Simpan catatan</button><button type="button" class="btn btn-secondary" data-action="dosen-feedback" data-nim="${esc(nim)}">⬇️ Ekspor umpan balik (.json)</button></div></form>`;
    } else if (tab === "disc") body = App.viewDisc(s);
    else if (tab === "inq") body = App.viewInq(s);
    else if (tab === "kuis") body = App.viewQuiz(s);
    else body = App.viewRefleksi(s);
    return `<p class="breadcrumb"><a href="#/dosen">Mode Dosen</a> / ${esc(p.nama)}</p>
      <div class="page-head"><h1>${esc(p.nama || "(tanpa nama)")}</h1><p>NIM ${esc(nim)}${p.kelas ? " · " + esc(p.kelas) : ""}${p.prodi ? " · " + esc(p.prodi) : ""} · Diekspor ${C.formatDate(stu.exportedAt)} · Diimpor ${C.formatDate(stu.importedAt)}</p><p>${App.sealChip(stu)}</p></div>
      <div class="tabs" role="tablist" aria-label="Bagian penilaian">${Object.entries(TABS)
        .map(([k, l]) => `<button type="button" role="tab" id="dtab-${k}" aria-selected="${k === tab}" aria-controls="dosen-panel" data-action="dosen-tab" data-tab="${k}">${l}</button>`)
        .join("")}</div>
      <section class="card stack" id="dosen-panel" role="tabpanel" aria-labelledby="dtab-${tab}">${body}</section>`;
  }

  App.actions["dosen-tab"] = (el) => {
    App.ui.dosenTab = el.dataset.tab;
    App.render({ focusSel: "#dtab-" + el.dataset.tab });
  };

  App.changes.rubric = (el) => {
    const g = gradeOf(el.dataset.nim);
    (g[el.dataset.kind] = g[el.dataset.kind] || {})[el.dataset.crit] = Number(el.value);
    g.savedAt = App.now();
    App.saveDosen();
    App.render();
  };

  App.forms["dosen-catatan"] = (form, fd) => {
    const g = gradeOf(form.dataset.nim);
    g.catatan = String(fd.get("catatan") || "").trim();
    g.savedAt = App.now();
    App.saveDosen();
    App.toast("Catatan tersimpan.");
  };

  /** Foto tidak disimpan di perangkat dosen (terlalu besar); hanya ditandai dan disimpan di memori sesi. */
  function stripPhotos(data) {
    const copy = JSON.parse(JSON.stringify(data));
    for (const st of Object.values(copy.inq || {})) {
      for (const d of (st && Array.isArray(st.data) && st.data) || []) {
        if (d && d.foto) {
          delete d.foto;
          d.fotoAda = true;
        }
      }
    }
    return copy;
  }

  App.changes["dosen-import"] = async function (el) {
    const files = Array.from(el.files || []);
    el.value = "";
    let ok = 0;
    const errors = [];
    for (const f of files) {
      try {
        const obj = JSON.parse(await App.readFile(f));
        const v = C.validatePortfolio(obj);
        if (!v.ok) {
          errors.push(f.name + ": " + v.reason);
          continue;
        }
        const nim = String(obj.data.profile.nim).trim();
        // Uji tampil lebih dulu: berkas yang membuat tampilan galat ditolak, bukan disimpan.
        try {
          const s = App.mergeState(obj.data);
          App.summary(s);
          App.viewDisc(s);
          App.viewInq(s);
          App.viewQuiz(s);
          App.viewRefleksi(s);
        } catch {
          errors.push(f.name + ": isi portofolio rusak");
          continue;
        }
        App.dosen.students[nim] = { data: stripPhotos(obj.data), exportedAt: obj.exportedAt, importedAt: App.now(), seal: C.checkSeal(obj) };
        App.dosenFull[nim] = obj.data;
        ok += 1;
      } catch {
        errors.push(f.name + ": bukan JSON yang valid");
      }
    }
    App.saveDosen();
    App.toast(`${ok} portofolio diimpor${errors.length ? `, ${errors.length} gagal (${errors[0]})` : ""}.`, errors.length > 0 && ok === 0);
    App.render();
  };

  App.actions["dosen-del"] = (el) => {
    const nim = el.dataset.nim;
    if (!window.confirm(`Hapus data mahasiswa NIM ${nim} beserta nilainya dari perangkat ini?`)) return;
    delete App.dosen.students[nim];
    delete App.dosen.grades[nim];
    delete App.dosenFull[nim];
    App.saveDosen();
    App.render();
  };

  App.actions["dosen-csv"] = () => {
    const header = ["NIM", "Nama", "Kelas", "Prodi", "Tahap Discovery", "Misi tuntas", "Tahap Inquiry", "Penyelidikan tuntas", "Kuis terbaik", "Nilai Discovery", "Nilai Inquiry", "Nilai akhir", "Huruf", "Sikap (penilaian diri)", "Catatan"];
    const rows = Object.entries(App.dosen.students).map(([nim, stu]) => {
      const p = stu.data.profile;
      const r = App.scoresFor(nim);
      const g = App.dosen.grades[nim] || {};
      const v = (x) => (x === null || x === undefined ? "" : x);
      return [nim, p.nama, p.kelas, p.prodi, `${r.sum.discDone}/${r.sum.discTotal}`, r.sum.missionsComplete, `${r.sum.inqDone}/${r.sum.inqTotal}`, r.sum.invComplete, v(r.sum.quizBest), v(r.parts.disc), v(r.parts.inq), v(r.akhir), r.akhir === null ? "" : r.huruf, v(r.sum.attitude.overall), g.catatan || ""];
    });
    App.download(`rekap-nilai-jelajah-${App.today()}.csv`, "\ufeff" + C.toCSV([header, ...rows]), "text/csv;charset=utf-8");
    App.toast("Rekap diekspor.");
  };

  App.actions["dosen-feedback"] = (el) => {
    const nim = el.dataset.nim;
    const stu = App.dosen.students[nim];
    const g = gradeOf(nim);
    const r = App.scoresFor(nim);
    const out = C.seal({
      app: C.APP_ID,
      type: "feedback",
      version: C.SCHEMA_VERSION,
      at: App.now(),
      nim,
      nama: stu.data.profile.nama,
      disc: { levels: g.disc, score: r.parts.disc },
      inq: { levels: g.inq, score: r.parts.inq },
      kuis: r.sum.quizBest,
      nilaiAkhir: r.akhir,
      huruf: r.akhir === null ? "-" : r.huruf,
      catatan: g.catatan || "",
    });
    App.download(`umpan-balik-${App.slug(nim)}.json`, JSON.stringify(out, null, 2), "application/json");
    App.toast("Umpan balik diekspor. Kirim berkas ini ke mahasiswa.");
  };
})();
