/* Kuis evaluasi, refleksi terstruktur, penilaian diri, dan penilaian antarteman. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const qById = (id) => D.QUIZ.find((q) => q.id === id);
  const LETTER = ["A", "B", "C", "D", "E"];

  // ---------- Kuis ----------
  App.pages.kuis = function () {
    const q = App.ui.quiz;
    if (q && q.result) return result(q);
    if (q && q.order) return quizForm(q);
    const attempts = App.state.quiz.attempts;
    const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
    const rows = attempts
      .slice()
      .reverse()
      .map((a, i) => `<tr><td>${attempts.length - i}</td><td>${C.formatDate(a.at)}</td><td>${a.correct}/${a.total}</td><td><strong>${a.score}</strong></td><td>${a.score >= D.QUIZ_KKM ? '<span class="chip ok">Tuntas</span>' : '<span class="chip warn">Belum tuntas</span>'}</td></tr>`)
      .join("");
    return `<div class="page-head"><h1>Kuis Evaluasi</h1><p>${Object.values(D.QUIZ_PLAN).reduce((a, b) => a + b, 0)} soal pilihan ganda diambil acak dari bank ${D.QUIZ.length} soal (${Object.entries(D.QUIZ_PLAN).map(([k, n]) => n + " " + k).join(", ")}) tentang konsep Discovery–Inquiry, simbol Pancasila, lambang negara, serta hak dan kewajiban. Soal dan urutannya berbeda setiap percobaan.</p></div>
      <div class="grid grid-3">
        <div class="card"><p class="muted small">KKM</p><p class="stat">${D.QUIZ_KKM}</p></div>
        <div class="card"><p class="muted small">Nilai terbaik</p><p class="stat">${best === null ? "–" : best}</p></div>
        <div class="card"><p class="muted small">Percobaan</p><p class="stat">${attempts.length}</p></div>
      </div>
      <p style="margin:20px 0"><button type="button" class="btn" data-action="quiz-start">${attempts.length ? "Coba lagi" : "Mulai kuis"}</button></p>
      ${rows ? `<h2>Riwayat</h2><div class="table-wrap"><table><thead><tr><th>#</th><th>Waktu</th><th>Benar</th><th>Nilai</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>` : ""}`;
  };

  function quizForm(q) {
    const answered = Object.keys(q.answers).length;
    const items = q.order
      .map((id, i) => {
        const item = qById(id);
        return `<fieldset class="card" style="margin-bottom:14px"><legend><strong>Soal ${i + 1}.</strong> <span class="chip ${item.level === "HOTS" ? "gold" : "info"}">${esc(item.level)} · ${esc(item.ranah)}</span> ${esc(item.soal)}</legend>
        ${item.opsi
          .map(
            (o, k) => `<label class="option"><input type="radio" name="${id}" value="${k}" id="q-${id}-${k}" data-change="quiz-answer" ${q.answers[id] === k ? "checked" : ""}>
          <span><strong>${LETTER[k]}.</strong> ${esc(o)}</span></label>`
          )
          .join("")}</fieldset>`;
      })
      .join("");
    return `<div class="page-head row-between"><h1>Kuis Evaluasi</h1><span class="chip info" id="quiz-count">Terjawab ${answered}/${q.order.length}</span></div>
      <form data-handler="quiz">${items}
      <div class="row"><button class="btn" type="submit">Kumpulkan jawaban</button><button type="button" class="btn btn-ghost" data-action="quiz-cancel">Batal</button></div></form>`;
  }

  function result(q) {
    const r = q.result;
    const pass = r.score >= D.QUIZ_KKM;
    const items = q.order
      .map((id, i) => {
        const item = qById(id);
        const d = r.detail.find((x) => x.id === id);
        return `<div class="card" style="margin-bottom:12px"><p><strong>Soal ${i + 1}.</strong> <span class="chip ${item.level === "HOTS" ? "gold" : "info"}">${esc(item.level)} · ${esc(item.ranah)}</span> ${esc(item.soal)}</p>
        ${item.opsi
          .map((o, k) => {
            const cls = k === item.answer ? "correct" : d.chosen === k ? "wrong" : "";
            const tag = k === item.answer ? " ✓ kunci" : d.chosen === k ? " ✗ jawaban Anda" : "";
            return `<div class="option ${cls}" style="cursor:default"><span><strong>${LETTER[k]}.</strong> ${esc(o)}<span class="small"><strong>${tag}</strong></span></span></div>`;
          })
          .join("")}
        ${d.chosen === null ? '<p class="small chip warn">Tidak dijawab</p>' : ""}
        <p class="small alert alert-info"><strong>Pembahasan:</strong> ${esc(item.bahas)}</p></div>`;
      })
      .join("");
    return `<div class="page-head"><h1>Hasil Kuis</h1></div>
      <div class="alert ${pass ? "alert-ok" : "alert-warn"}" role="status"><p class="stat">${r.score}</p>
      <p>${r.correct} dari ${r.total} benar · ${pass ? "Tuntas (≥ KKM " + D.QUIZ_KKM + ")" : "Belum tuntas (KKM " + D.QUIZ_KKM + "). Pelajari pembahasan lalu coba lagi."}</p></div>
      ${levelTable(App.levelBreakdown(q.order, r))}
      <div class="row" style="margin-bottom:16px"><button type="button" class="btn" data-action="quiz-start">Coba lagi</button><button type="button" class="btn btn-ghost" data-action="quiz-cancel">Kembali</button></div>
      <h2>Pembahasan</h2>${items}`;
  }

  /** Skor per level kognitif untuk satu percobaan. */
  App.levelBreakdown = function (order, result) {
    const out = {};
    order.forEach((id) => {
      const item = qById(id);
      const d = result.detail.find((x) => x.id === id);
      if (!item) return;
      const b = (out[item.level] = out[item.level] || { benar: 0, total: 0 });
      b.total += 1;
      if (d && d.ok) b.benar += 1;
    });
    return out;
  };
  function levelTable(b) {
    const rows = Object.keys(D.QUIZ_LEVELS)
      .filter((k) => b[k])
      .map((k) => `<tr><td>${esc(D.QUIZ_LEVELS[k])}</td><td>${b[k].benar}/${b[k].total}</td><td style="min-width:140px">${App.progressBar(b[k].benar, b[k].total, D.QUIZ_LEVELS[k])}</td></tr>`)
      .join("");
    return `<div class="table-wrap" style="margin-bottom:16px"><table><caption class="sr-only">Skor per level kognitif</caption><thead><tr><th>Level</th><th>Benar</th><th>Capaian</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  App.actions["quiz-start"] = () => {
    App.ui.quiz = { order: C.pickQuiz(D.QUIZ, D.QUIZ_PLAN).map((q) => q.id), answers: {} };
    App.render({ focus: true });
    window.scrollTo(0, 0);
  };
  App.actions["quiz-cancel"] = () => {
    App.ui.quiz = null;
    App.render({ focus: true });
  };
  App.changes["quiz-answer"] = (el) => {
    App.ui.quiz.answers[el.name] = Number(el.value);
    const badge = document.getElementById("quiz-count");
    if (badge) badge.textContent = `Terjawab ${Object.keys(App.ui.quiz.answers).length}/${App.ui.quiz.order.length}`;
  };
  App.forms.quiz = function () {
    const q = App.ui.quiz;
    const empty = q.order.length - Object.keys(q.answers).length;
    if (empty > 0 && !window.confirm(`${empty} soal belum dijawab. Tetap kumpulkan?`)) return;
    const questions = q.order.map(qById);
    const r = C.scoreQuiz(questions, q.answers);
    q.result = r;
    App.state.quiz.attempts.push({ at: App.now(), score: r.score, correct: r.correct, total: r.total, order: q.order.slice(), answers: Object.assign({}, q.answers) });
    App.save();
    App.render({ focus: true, enter: true });
    if (r.score >= D.QUIZ_KKM) App.celebrate();
    window.scrollTo(0, 0);
  };

  // ---------- Refleksi & sikap ----------
  const TABS = { refleksi: "Refleksi", sikap: "Penilaian diri", teman: "Penilaian antarteman" };

  App.pages.refleksi = function () {
    const tab = TABS[App.ui.refTab] ? App.ui.refTab : "refleksi";
    const body = tab === "refleksi" ? reflection() : tab === "sikap" ? selfAssessment() : peers();
    return `<div class="page-head"><h1>Refleksi & Penilaian Sikap</h1><p>Refleksi terstruktur dan penilaian sikap berbasis dimensi Profil Pelajar Pancasila.</p></div>
      <div class="tabs" role="tablist" aria-label="Bagian refleksi">${Object.entries(TABS)
        .map(([k, l]) => `<button type="button" role="tab" id="rtab-${k}" aria-selected="${k === tab}" aria-controls="ref-panel" data-action="ref-tab" data-tab="${k}">${l}</button>`)
        .join("")}</div><section id="ref-panel" role="tabpanel" aria-labelledby="rtab-${tab}">${body}</section>`;
  };
  App.actions["ref-tab"] = (el) => {
    App.ui.refTab = el.dataset.tab;
    App.render({ focusSel: "#rtab-" + el.dataset.tab });
  };

  function reflection() {
    const r = App.state.refleksi;
    const k = "refleksi";
    return `<form class="card" data-handler="refleksi" data-form="${k}">
      ${r.savedAt ? `<p class="alert alert-ok small">Terakhir disimpan ${C.formatDate(r.savedAt)}.</p>` : ""}
      ${D.REFLECTION.map((f) => App.textarea(f.id, f.label, App.val(k, f.id, r.answers[f.id]), { rows: 3 })).join("")}
      <button class="btn" type="submit">Simpan refleksi</button></form>`;
  }
  App.forms.refleksi = function (form, fd) {
    const answers = {};
    D.REFLECTION.forEach((f) => (answers[f.id] = String(fd.get(f.id) || "").trim()));
    const filled = Object.values(answers).filter(Boolean).length;
    if (filled === 0) return App.toast("Isi minimal satu pertanyaan refleksi.", true);
    App.state.refleksi = { answers, savedAt: App.now() };
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast(`Refleksi tersimpan (${filled}/${D.REFLECTION.length} terisi).`);
    App.render();
  };

  App.attitudeResult = function (selfMap) {
    const res = C.attitudeScore(D.ATTITUDE, D.DIMENSIONS, selfMap);
    if (!res.complete) return "";
    return `<div class="table-wrap"><table><thead><tr><th>Dimensi</th><th>Rata-rata</th><th>Skor</th><th>Predikat</th></tr></thead><tbody>${res.dimensions
      .map((d) => `<tr><td>${esc(d.label)}</td><td>${d.avg.toFixed(2)}</td><td style="min-width:140px">${d.score}${App.progressBar(d.score, 100, d.label)}</td><td><span class="chip ${d.predicate.code === "SB" || d.predicate.code === "B" ? "ok" : "warn"}">${d.predicate.label}</span></td></tr>`)
      .join("")}</tbody><tfoot><tr><th>Rata-rata keseluruhan</th><th></th><th>${res.overall}</th><th>${C.predicate((res.overall / 100) * 4).label}</th></tr></tfoot></table></div>`;
  };

  function selfAssessment() {
    const s = App.state.sikap;
    const rows = D.DIMENSIONS.map((d) => {
      const items = D.ATTITUDE.filter((a) => a.dim === d.id);
      return `<tr><th colspan="5" style="background:var(--gold-soft)">${esc(d.label)}</th></tr>${items
        .map(
          (a) => `<tr><td id="lbl-${a.id}">${esc(a.teks)}</td>${D.SCALE.map(
            (lab, i) => `<td><input type="radio" name="${a.id}" value="${i + 1}" id="sk-${a.id}-${i + 1}" data-change="sikap" ${Number(s.self[a.id]) === i + 1 ? "checked" : ""} aria-label="${esc(lab)}" aria-describedby="lbl-${a.id}"></td>`
          ).join("")}</tr>`
        )
        .join("")}`;
    }).join("");
    const done = D.ATTITUDE.filter((a) => s.self[a.id]).length;
    return `<form class="card" data-handler="sikap">
      <p class="small muted">Pilih seberapa sering Anda menunjukkan sikap berikut selama kegiatan penemuan dan penyelidikan. Jawab jujur; penilaian diri adalah bahan refleksi, bukan nilai akhir.</p>
      <div class="table-wrap"><table class="likert"><thead><tr><th>Pernyataan</th>${D.SCALE.map((l, i) => `<th>${i + 1}<br><span class="small">${esc(l)}</span></th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
      <p class="small muted" id="sikap-count">${done}/${D.ATTITUDE.length} pernyataan terisi</p>
      <button class="btn" type="submit">Lihat hasil</button></form>
      ${s.savedAt ? `<section class="card" style="margin-top:16px"><h2>Hasil penilaian diri</h2>${App.attitudeResult(s.self)}</section>` : ""}`;
  }
  App.changes.sikap = (el) => {
    App.state.sikap.self[el.name] = Number(el.value);
    App.save();
    const c = document.getElementById("sikap-count");
    if (c) c.textContent = `${D.ATTITUDE.filter((a) => App.state.sikap.self[a.id]).length}/${D.ATTITUDE.length} pernyataan terisi`;
  };
  App.forms.sikap = function () {
    const res = C.attitudeScore(D.ATTITUDE, D.DIMENSIONS, App.state.sikap.self);
    if (!res.complete) return App.toast("Isi semua pernyataan terlebih dahulu.", true);
    App.state.sikap.savedAt = App.now();
    App.save();
    App.toast("Penilaian diri tersimpan.");
    App.render();
  };

  App.peerTable = function (list, withDelete) {
    if (!list.length) return `<p class="muted">Belum ada penilaian antarteman.</p>`;
    return `<div class="table-wrap"><table><thead><tr><th>Teman</th>${D.PEER_ASPECTS.map((a) => `<th>${esc(a.label)}</th>`).join("")}<th>Rata-rata</th><th>Catatan</th>${withDelete ? '<th><span class="sr-only">Aksi</span></th>' : ""}</tr></thead><tbody>${list
      .map((p) => {
        const vals = D.PEER_ASPECTS.map((a) => Number(p.skor[a.id]) || 0);
        const avg = vals.reduce((x, y) => x + y, 0) / vals.length;
        return `<tr><td>${esc(p.nama)}</td>${vals.map((v) => `<td>${v}</td>`).join("")}<td>${avg.toFixed(2)} <span class="chip">${C.predicate(avg).code}</span></td><td class="pre small">${esc(p.catatan || "-")}</td>${
          withDelete ? `<td><button type="button" class="btn btn-danger btn-sm" data-action="peer-del" data-pid="${p.id}" aria-label="Hapus penilaian ${esc(p.nama)}">✕</button></td>` : ""
        }</tr>`;
      })
      .join("")}</tbody></table></div>`;
  };

  function peers() {
    const k = "peer";
    return `<div class="grid grid-2"><form class="card" data-handler="peer" data-form="${k}"><h2>Nilai teman sekelompok</h2>
      ${App.input("nama", "Nama teman", App.val(k, "nama"), { required: true })}
      ${D.PEER_ASPECTS.map(
        (a) => `<div class="field"><label for="peer-${a.id}">${esc(a.label)}</label><select id="peer-${a.id}" name="${a.id}" required><option value="">Pilih…</option>${D.SCALE.map(
          (l, i) => `<option value="${i + 1}">${i + 1} — ${esc(l)}</option>`
        ).join("")}</select></div>`
      ).join("")}
      ${App.textarea("catatan", "Catatan (opsional)", App.val(k, "catatan"), { rows: 2 })}
      <button class="btn" type="submit">Tambah penilaian</button></form>
      <section class="card"><h2>Daftar penilaian</h2>${App.peerTable(App.state.sikap.peers, true)}</section></div>`;
  }
  App.forms.peer = function (form, fd) {
    const nama = String(fd.get("nama") || "").trim();
    const skor = {};
    for (const a of D.PEER_ASPECTS) {
      const v = Number(fd.get(a.id));
      if (!(v >= 1 && v <= 4)) return App.toast("Isi semua aspek penilaian.", true);
      skor[a.id] = v;
    }
    if (!nama) return App.toast("Nama teman wajib diisi.", true);
    App.state.sikap.peers.push({ id: C.uid("p"), nama, skor, catatan: String(fd.get("catatan") || "").trim(), at: App.now() });
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Penilaian teman ditambahkan.");
    App.render();
  };
  App.actions["peer-del"] = (el) => {
    if (!window.confirm("Hapus penilaian ini?")) return;
    App.state.sikap.peers = App.state.sikap.peers.filter((p) => p.id !== el.dataset.pid);
    App.save();
    App.render();
  };
})();
