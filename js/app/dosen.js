/* Mode dosen: impor portofolio, penilaian rubrik berbobot, rekap CSV, dan umpan balik. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;

  const gradeOf = (nim) => (App.dosen.grades[nim] = App.dosen.grades[nim] || { disc: {}, inq: {}, catatan: "" });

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

  App.pages.dosen = function (nim) {
    if (nim) return detail(nim);
    const list = Object.entries(App.dosen.students).sort((a, b) => String(a[1].data.profile.nama).localeCompare(String(b[1].data.profile.nama)));
    const fmt = (v) => (v === null || v === undefined ? "–" : v);
    const rows = list
      .map(([id, stu]) => {
        const p = stu.data.profile;
        const r = App.scoresFor(id);
        return `<tr><td><a href="#/dosen/${encodeURIComponent(id)}">${esc(p.nama || "(tanpa nama)")}</a></td><td>${esc(id)}</td><td>${esc(p.kelas || "-")}</td>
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
      <h2 style="margin-top:20px">Mahasiswa (${list.length})</h2>
      ${list.length ? `<div class="table-wrap"><table><thead><tr><th>Nama</th><th>NIM</th><th>Kelas</th><th>Discovery</th><th>Inquiry</th><th>Kuis</th><th>Nilai Discovery</th><th>Nilai Inquiry</th><th>Akhir</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="muted">Belum ada portofolio yang diimpor.</p>`}`;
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
    const s = App.mergeState(stu.data);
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
      <div class="page-head"><h1>${esc(p.nama || "(tanpa nama)")}</h1><p>NIM ${esc(nim)}${p.kelas ? " · " + esc(p.kelas) : ""}${p.prodi ? " · " + esc(p.prodi) : ""} · Diekspor ${C.formatDate(stu.exportedAt)} · Diimpor ${C.formatDate(stu.importedAt)}</p></div>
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
        App.dosen.students[nim] = { data: obj.data, exportedAt: obj.exportedAt, importedAt: App.now() };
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
    const out = {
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
    };
    App.download(`umpan-balik-${App.slug(nim)}.json`, JSON.stringify(out, null, 2), "application/json");
    App.toast("Umpan balik diekspor. Kirim berkas ini ke mahasiswa.");
  };
})();
