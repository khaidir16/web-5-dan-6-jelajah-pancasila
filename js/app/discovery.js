/* Misi Discovery Learning: enam tahap berurutan dengan dugaan awal permanen. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const TOTAL = 6;
  const VERDICT = { terbukti: ["ok", "Dugaan terbukti"], sebagian: ["warn", "Terbukti sebagian"], tidak: ["", "Dugaan tidak terbukti"] };
  App.DISC_VERDICT = VERDICT;

  const findMission = (id) => App.findMission(id);
  const missionState = (id) => {
    const st = (App.state.disc[id] = App.state.disc[id] || {});
    st.opened = st.opened || [];
    return st;
  };
  const fk = (id, n) => `disc:${id}:${n}`;
  const str = App.str;

  // ---------- Visual stimulus (SVG statis, tanpa gambar eksternal) ----------
  const VISUALS = {
    perisai: `<svg viewBox="0 0 200 220" role="img" aria-label="Perisai berisi lima simbol sila Pancasila">
      <path d="M20 20h160v90c0 55-40 90-80 100C60 200 20 165 20 110z" fill="#fff" stroke="#222" stroke-width="4"/>
      <path d="M20 20h80v85H20z" fill="#c62828"/><path d="M100 105h80v5c0 50-35 85-80 100z" fill="#c62828"/>
      <rect x="20" y="100" width="160" height="10" fill="#222"/>
      <path d="M78 80h44v40c0 14-10 24-22 28-12-4-22-14-22-28z" fill="#222" stroke="#f2c94c" stroke-width="2"/>
      <text x="100" y="117" text-anchor="middle" font-size="26" fill="#f2c94c">★</text>
      <text x="55" y="72" text-anchor="middle" font-size="34">🐂</text>
      <text x="145" y="72" text-anchor="middle" font-size="34">🌳</text>
      <text x="55" y="160" text-anchor="middle" font-size="32">🌾</text>
      <text x="145" y="160" text-anchor="middle" font-size="30">⛓</text></svg>`,
    garuda: `<svg viewBox="0 0 220 200" role="img" aria-label="Ilustrasi Garuda dengan pertanyaan jumlah bulu">
      <circle cx="110" cy="95" r="80" fill="#fbf3dc" stroke="#c99a1c" stroke-width="4"/>
      <text x="110" y="125" text-anchor="middle" font-size="90">🦅</text>
      <g font-size="13" font-weight="700" fill="#0a4a40">
        <rect x="4" y="44" width="76" height="24" rx="12" fill="#fff" stroke="#c99a1c"/><text x="42" y="61" text-anchor="middle">sayap: ?</text>
        <rect x="140" y="12" width="76" height="24" rx="12" fill="#fff" stroke="#c99a1c"/><text x="178" y="29" text-anchor="middle">leher: ?</text>
        <rect x="140" y="150" width="76" height="24" rx="12" fill="#fff" stroke="#c99a1c"/><text x="178" y="167" text-anchor="middle">ekor: ?</text>
      </g>
      <rect x="45" y="178" width="130" height="18" rx="9" fill="#fff" stroke="#222"/>
      <text x="110" y="191" text-anchor="middle" font-size="11" font-style="italic">B… T… I…</text></svg>`,
    perilaku: `<svg viewBox="0 0 240 170" role="img" aria-label="Album foto perilaku sehari-hari">
      ${["🙏", "🤝", "🧒🏽🧒🏻", "🗳️", "🍱", "🕌⛪"]
        .map((e, i) => {
          const x = 10 + (i % 3) * 77;
          const y = 10 + Math.floor(i / 3) * 80;
          return `<rect x="${x}" y="${y}" width="70" height="72" rx="10" fill="#fff" stroke="#c99a1c" stroke-width="2"/><text x="${x + 35}" y="${y + 47}" text-anchor="middle" font-size="28">${e}</text>`;
        })
        .join("")}</svg>`,
  };

  // ---------- Daftar misi ----------
  App.pages.penemuan = function (id) {
    if (id) return missionPage(id);
    const cards = App.missions().map((m) => {
      const st = App.state.disc[m.id];
      const done = C.countDone(App.stagesDone(st), TOTAL);
      const cta = done === TOTAL ? "Lihat hasil" : done || (st && Object.keys(st).length) ? "Lanjutkan" : "Mulai misi";
      return `<a class="card card-link act-card ${m.custom ? "custom" : ""}" href="#/penemuan/${esc(m.id)}">
        <div class="act-head"><span class="act-icon" aria-hidden="true">${esc(m.ikon || "🔎")}</span><span class="chip">${done === TOTAL ? "✓ Tuntas" : esc(m.fase)}</span></div>
        <div class="act-body">
          <span class="small muted" style="font-weight:700;text-transform:uppercase;letter-spacing:.06em">${esc(m.tema)}</span>
          <h3>${esc(m.judul)}</h3>
          <p class="small muted" style="margin:0">${esc(m.ringkas)}</p>
          <div class="act-foot">${App.stageDots(st, TOTAL)}<span class="small muted">${done}/${TOTAL} tahap</span><span class="act-cta">${cta} →</span></div>
        </div>
      </a>`;
    }).join("");
    return `<div class="page-head"><h1>Misi Penemuan (Discovery)</h1>
      <p>Temukan sendiri konsep simbol sila Pancasila dan lambang negara melalui enam sintaks Discovery Learning. Tahap berikutnya terbuka setelah tahap sebelumnya selesai.</p></div>
      <div class="grid grid-3">${cards}</div>`;
  };

  function missionPage(id) {
    const m = findMission(id);
    if (!m) return App.pages.notfound();
    const st = App.state.disc[id] || { opened: [] };
    const access = C.stageAccess(TOTAL, App.stagesDone(st));
    const cur = App.pickStage(TOTAL, access, App.ui.discStage[id]);
    App.ui.discStage[id] = cur;
    const panel = [null, s1, s2, s3, s4, s5, s6][cur](m, st);
    return `<p class="breadcrumb"><a href="#/penemuan">Misi Penemuan</a> / ${esc(m.judul)}</p>
      <div class="page-head"><h1>${esc(m.judul)}</h1><p class="row"><span class="chip info">${esc(m.fase)}</span><span class="chip">${esc(m.tema)}</span></p></div>
      <section class="case-reader" aria-labelledby="stim-title">
        <div class="row-between"><h2 id="stim-title" style="font-size:1.1rem;margin:0">Stimulus</h2>${App.speakBtn("stim-text")}</div>
        <div class="stimulus"><div class="visual">${VISUALS[m.visual] || `<div style="font-size:5rem" aria-hidden="true">${esc(m.ikon || "🔎")}</div>`}</div><div id="stim-text">${m.narasi.map((p) => `<p>${esc(p)}</p>`).join("")}${m.id === "rahasia-garuda" ? `<p class="small" style="margin-top:8px">📌 Gunakan lambang Garuda Pancasila yang terpasang di kelasmu sebagai bahan pengamatan (wajib ada di ruang kelas, Pasal 51 UU 24/2009). Gambar resmi dapat dilihat di <a href="${esc(D.GARUDA_REF.gambar)}" target="_blank" rel="noopener noreferrer">sumber ini ↗</a>. Ilustrasi di samping hanya penanda, bukan lambang negara.</p>` : ""}</div></div>
      </section>
      <details style="margin-top:12px"><summary>Pertanyaan pemantik</summary><ul>${m.pemantik.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></details>
      ${App.stepper(D.DISC_SYNTAX, access, cur, "disc-stage", id)}
      <section class="card teal" aria-labelledby="stage-title">${App.stageIntro(D.DISC_SYNTAX, cur, TOTAL, "Discovery")}${panel}</section>`;
  }

  const next = (m, n) => App.nextBtn("disc-stage", m.id, n, TOTAL);
  const savedNote = (x, m, n) => (x ? `<div class="alert alert-ok" style="margin-top:14px"><p>Tersimpan ${C.formatDate(x.at)}.</p>${next(m, n)}</div>` : "");

  function s1(m, st) {
    const k = fk(m.id, 1);
    const x = st.s1 || {};
    return `<form data-handler="disc1" data-form="${k}" data-id="${m.id}">
      ${App.textarea("pengamatan", "Apa saja yang kamu amati dari stimulus?", App.val(k, "pengamatan", x.pengamatan), { required: true, rows: 3, hint: "Tuliskan apa yang terlihat, bukan artinya. Minimal 5 kata." })}
      ${App.textarea("penasaran", "Hal apa yang membuatmu penasaran?", App.val(k, "penasaran", x.penasaran), { rows: 2 })}
      <button class="btn" type="submit">${st.s1 ? "Perbarui" : "Simpan pengamatan"}</button></form>${savedNote(st.s1, m, 1)}`;
  }

  function s2(m, st) {
    if (st.s2) {
      return `<div class="alert alert-ok"><p><strong>Dugaan sementara terkunci</strong> (${C.formatDate(st.s2.at)}). Dugaan ini akan dibuktikan di tahap 5.</p></div>
        <h3>Pertanyaan</h3><div class="locked-answer">${esc(st.s2.pertanyaan.join("\n"))}</div>
        <h3 style="margin-top:12px">Dugaan sementara</h3><div class="locked-answer">${esc(st.s2.dugaan)}</div>
        <p style="margin-top:14px">${next(m, 2)}</p>`;
    }
    const k = fk(m.id, 2);
    return `<form data-handler="disc2" data-form="${k}" data-id="${m.id}">
      ${App.textarea("pertanyaan", "Pertanyaan yang ingin kamu jawab (satu per baris)", App.val(k, "pertanyaan"), { required: true, rows: 3, hint: "Minimal 2 pertanyaan, mis. “Mengapa simbolnya banteng?”" })}
      ${App.textarea("dugaan", "Dugaan sementara (hipotesis) jawabanmu", App.val(k, "dugaan"), { required: true, rows: 3, hint: "Minimal 8 kata. Dugaan dikunci permanen setelah dikirim agar dapat dibuktikan." })}
      <button class="btn" type="submit">Kunci dugaan</button></form>`;
  }

  function s3(m, st) {
    const k = fk(m.id, 3);
    const x = st.s3 || {};
    const opened = new Set(st.opened || []);
    const cards = m.clues
      .map((c) =>
        opened.has(c.id)
          ? `<div class="clue open"><div class="clue-title"><span class="clue-ikon" aria-hidden="true">${esc(c.ikon)}</span>${esc(c.judul)}</div><p class="small" style="margin:0">${esc(c.isi)}</p></div>`
          : `<div class="clue"><div class="clue-title"><span class="clue-ikon" aria-hidden="true">❔</span>${esc(c.judul)}</div>
            <button type="button" class="btn btn-secondary btn-sm" data-action="clue-open" data-id="${esc(m.id)}" data-clue="${esc(c.id)}" id="clue-${esc(c.id)}">Buka petunjuk</button></div>`
      )
      .join("");
    const all = opened.size >= m.clues.length;
    return `<p class="small muted">Buka semua kartu petunjuk, lalu catat informasi penting dengan kalimatmu sendiri.</p>
      <p class="small"><strong>${opened.size}/${m.clues.length}</strong> petunjuk dibuka</p>${App.progressBar(opened.size, m.clues.length, "Petunjuk dibuka")}
      <div class="clue-grid">${cards}</div>
      <form data-handler="disc3" data-form="${k}" data-id="${m.id}">
      ${App.textarea("catatan", "Catatan data penting", App.val(k, "catatan", x.catatan), { required: true, rows: 4, hint: all ? "" : "Buka semua petunjuk terlebih dahulu." })}
      <button class="btn" type="submit" ${all ? "" : "disabled"}>${st.s3 ? "Perbarui catatan" : "Simpan data"}</button></form>${savedNote(st.s3, m, 3)}`;
  }

  function s4(m, st) {
    const k = fk(m.id, 4);
    const x = st.s4 || {};
    const tryAns = st.s4 ? st.s4.answers : st.try4 && st.try4.answers;
    const result = tryAns ? C.scoreMatching(m.matching.items, tryAns) : null;
    const tries = st.tries4 || 0;
    const status = st.s4
      ? `<div class="alert alert-ok"><p>Semua pasangan tepat dalam ${tries} percobaan${st.s4.firstCorrect ? " (langsung tepat pada percobaan pertama)" : ""}.</p></div>`
      : result
        ? `<div class="alert alert-warn" role="status"><p>${result.correct}/${result.total} pasangan tepat. Baca lagi kartu petunjuk di tahap 3, lalu perbaiki yang belum tepat.</p></div>`
        : "";
    return `${status}<form data-handler="disc4" data-form="${k}" data-id="${m.id}">
      <fieldset><legend>${esc(m.matching.instruksi)}</legend>${App.matchingRows("mt", m.matching.items, m.matching.options, tryAns, result, Boolean(st.s4))}</fieldset>
      ${App.textarea("pola", "Pola/keteraturan apa yang kamu temukan?", App.val(k, "pola", x.pola), { required: true, rows: 3 })}
      <button class="btn" type="submit">${st.s4 ? "Perbarui pola" : "Periksa pencocokan"}</button></form>${st.s4 ? `<p style="margin-top:14px">${next(m, 4)}</p>` : ""}`;
  }

  function s5(m, st) {
    const k = fk(m.id, 5);
    const x = st.s5 || {};
    const dugaan = st.s2 ? st.s2.dugaan : "";
    const revisi = App.val(k, "revisi", x.revisi, dugaan);
    const verdict = x.verdict || App.draft(k, "verdict");
    return `<h3>Dugaan awal (terkunci)</h3><div class="locked-answer">${esc(dugaan)}</div>
      <form data-handler="disc5" data-form="${k}" data-id="${m.id}" style="margin-top:14px">
      <fieldset><legend>Setelah mengolah data, dugaanmu …</legend>${Object.entries(VERDICT)
        .map(([v, [, label]]) => `<label class="check"><input type="radio" name="verdict" value="${v}" ${verdict === v ? "checked" : ""} required><span>${label}</span></label>`)
        .join("")}</fieldset>
      ${App.textarea("revisi", "Perbaiki dugaanmu berdasarkan data", revisi, { required: true, rows: 4, hint: "Jika dugaan sudah tepat, tetap lengkapi dengan bukti." })}
      <h3>Perbedaan dengan dugaan awal</h3><div id="diff-preview">${App.renderDiff(dugaan, revisi)}</div>
      ${App.textarea("bukti", "Data mana yang membuktikannya?", App.val(k, "bukti", x.bukti), { required: true, rows: 3, hint: "Minimal 5 kata." })}
      <button class="btn" type="submit">${st.s5 ? "Perbarui pembuktian" : "Simpan pembuktian"}</button></form>${savedNote(st.s5, m, 5)}`;
  }

  function s6(m, st) {
    const k = fk(m.id, 6);
    const x = st.s6 || {};
    const cek = new Set(x.konsep || []);
    const inv = App.findInv(m.inquiry);
    const done = st.s6
      ? `<div class="alert alert-ok" style="margin-top:14px"><p><strong>Misi tuntas!</strong> Bandingkan kesimpulanmu dengan rumusan konsep berikut.</p>
          <div class="locked-answer">${esc(m.kesimpulanModel)}</div>
          <p style="margin-top:10px">Konsep yang ditemukan dapat dipakai untuk menyelidiki penerapannya.</p>
          <div class="row">${inv ? `<a class="btn" href="#/penyelidikan/${inv.id}">Lanjut selidiki: ${esc(inv.judul)} →</a>` : ""}<a class="btn btn-ghost" href="#/refleksi">Isi refleksi</a></div></div>`
      : "";
    return `<form data-handler="disc6" data-form="${k}" data-id="${m.id}">
      ${App.textarea("kesimpulan", "Kesimpulan/konsep yang kamu temukan", App.val(k, "kesimpulan", x.kesimpulan), { required: true, rows: 4, hint: "Tulis dengan kalimatmu sendiri. Minimal 10 kata." })}
      <fieldset><legend>Periksa: apakah kesimpulanmu memuat hal berikut?</legend>${m.konsep
        .map((c, i) => `<label class="check"><input type="checkbox" name="konsep" value="${i}" ${cek.has(i) ? "checked" : ""}><span>${esc(c)}</span></label>`)
        .join("")}</fieldset>
      <button class="btn" type="submit">${st.s6 ? "Perbarui kesimpulan" : "Simpan kesimpulan"}</button></form>${done}${st.s6 ? App.cekBlock("disc", m, st) : ""}`;
  }

  // ---------- Handler ----------
  function goStage(id, n) {
    App.ui.discStage[id] = n;
    App.render({ focusSel: "#stage-title" });
  }
  function finish(form, key, data, msg) {
    const st = missionState(form.dataset.id);
    st[key] = Object.assign(data, { at: App.now() });
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast(msg || "Tersimpan.");
    App.render({ focusSel: "#stage-title" });
  }

  App.actions["disc-stage"] = (el) => goStage(el.dataset.id, Number(el.dataset.stage));

  App.forms.disc1 = function (form, fd) {
    const pengamatan = str(fd, "pengamatan");
    if (C.wordCount(pengamatan) < 5) return App.toast("Tuliskan pengamatan minimal 5 kata.", true);
    finish(form, "s1", { pengamatan, penasaran: str(fd, "penasaran") }, "Pengamatan tersimpan.");
  };

  App.forms.disc2 = function (form, fd) {
    const id = form.dataset.id;
    const st = missionState(id);
    if (st.s2) return App.toast("Dugaan sudah terkunci.", true);
    const pertanyaan = App.lines(fd.get("pertanyaan"));
    const dugaan = str(fd, "dugaan");
    if (pertanyaan.length < 2) return App.toast("Tulis minimal 2 pertanyaan (satu per baris).", true);
    if (C.wordCount(dugaan) < 8) return App.toast("Dugaan sementara minimal 8 kata.", true);
    if (!window.confirm("Dugaan akan dikunci permanen dan tidak dapat diubah. Kirim sekarang?")) return;
    st.s2 = { pertanyaan, dugaan, at: App.now() };
    App.clearDraft(form.dataset.form);
    App.save();
    App.toast("Dugaan tersimpan dan dikunci.");
    goStage(id, 3);
  };

  App.actions["clue-open"] = (el) => {
    const st = missionState(el.dataset.id);
    if (!st.opened.includes(el.dataset.clue)) st.opened.push(el.dataset.clue);
    App.save();
    const m = findMission(el.dataset.id);
    const nextClosed = m.clues.find((c) => !st.opened.includes(c.id));
    App.render({ focusSel: nextClosed ? "#clue-" + nextClosed.id : "textarea[name='catatan']" });
  };

  App.forms.disc3 = function (form, fd) {
    const m = findMission(form.dataset.id);
    const st = missionState(m.id);
    if (st.opened.length < m.clues.length) return App.toast("Buka semua kartu petunjuk terlebih dahulu.", true);
    const catatan = str(fd, "catatan");
    if (C.wordCount(catatan) < 5) return App.toast("Catatan data minimal 5 kata.", true);
    finish(form, "s3", { catatan, dibuka: st.opened.length }, "Data tersimpan.");
  };

  App.forms.disc4 = function (form, fd) {
    const m = findMission(form.dataset.id);
    const st = missionState(m.id);
    const pola = str(fd, "pola");
    if (!pola) return App.toast("Tuliskan pola yang kamu temukan.", true);
    if (st.s4) return finish(form, "s4", Object.assign(st.s4, { pola }), "Pola diperbarui.");
    const answers = {};
    m.matching.items.forEach((it) => (answers[it.id] = str(fd, it.id)));
    const r = C.scoreMatching(m.matching.items, answers);
    if (!r.complete) return App.toast("Lengkapi semua pasangan terlebih dahulu.", true);
    st.tries4 = (st.tries4 || 0) + 1;
    if (r.allCorrect) {
      delete st.try4;
      finish(form, "s4", { answers, pola, firstCorrect: st.tries4 === 1, tries: st.tries4 }, "Semua pasangan tepat!");
      return;
    }
    st.try4 = { answers, at: App.now() };
    App.setDraft(form.dataset.form, "pola", pola);
    App.save();
    App.toast(`${r.correct}/${r.total} tepat. Perbaiki yang ditandai.`, true);
    App.render({ focusSel: "#stage-title" });
  };

  App.forms.disc5 = function (form, fd) {
    const verdict = str(fd, "verdict");
    const revisi = str(fd, "revisi");
    const bukti = str(fd, "bukti");
    if (!VERDICT[verdict]) return App.toast("Pilih hasil pembuktian dugaanmu.", true);
    if (!revisi) return App.toast("Perbaikan dugaan tidak boleh kosong.", true);
    if (C.wordCount(bukti) < 5) return App.toast("Bukti minimal 5 kata.", true);
    const st = missionState(form.dataset.id);
    finish(form, "s5", { verdict, revisi, bukti, diff: C.summarizeDiff(C.diffWords(st.s2.dugaan, revisi)) }, "Pembuktian tersimpan.");
  };

  App.forms.disc6 = function (form, fd) {
    const kesimpulan = str(fd, "kesimpulan");
    if (C.wordCount(kesimpulan) < 10) return App.toast("Kesimpulan minimal 10 kata.", true);
    const first = !missionState(form.dataset.id).s6;
    finish(form, "s6", { kesimpulan, konsep: fd.getAll("konsep").map(Number) }, "Kesimpulan tersimpan. Misi tuntas!");
    if (first) App.celebrate();
  };

  App.draftHooks.disc5 = function (form, el) {
    if (el.name !== "revisi") return;
    const st = App.state.disc[form.dataset.id];
    const box = document.getElementById("diff-preview");
    if (st && st.s2 && box) box.innerHTML = App.renderDiff(st.s2.dugaan, el.value);
  };
})();
