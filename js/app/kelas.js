/* Mode Kelas: tampilan proyektor untuk memimpin kelas SD per tahap sintaks. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const DEFAULT_MIN = { disc: [5, 5, 10, 10, 7, 8], inq: [5, 5, 5, 15, 10, 8] };

  const ui = () =>
    (App.ui.kelas = App.ui.kelas || { stage: 1, reveal: 0, key: false, timer: { remaining: null, running: false, endAt: 0 }, groups: null });
  const getItem = (kind, id) => (kind === "inq" ? App.findInv(id) : App.findMission(id));
  const syntaxOf = (kind) => (kind === "inq" ? D.INQ_SYNTAX : D.DISC_SYNTAX);
  const minutesFor = (kind, n) => DEFAULT_MIN[kind][n - 1] || 5;
  const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  // ---------- Timer (diperbarui tanpa render ulang halaman) ----------
  let tick = null;
  function remaining(t) {
    return t.running ? Math.max(0, Math.round((t.endAt - Date.now()) / 1000)) : t.remaining;
  }
  function paintTimer() {
    const k = ui();
    const el = document.getElementById("kelas-timer");
    if (!el) {
      clearInterval(tick);
      tick = null;
      return;
    }
    const sec = remaining(k.timer);
    el.textContent = fmt(sec);
    el.classList.toggle("low", sec <= 30);
    if (k.timer.running && sec === 0) {
      k.timer.running = false;
      k.timer.remaining = 0;
      clearInterval(tick);
      tick = null;
      el.classList.add("low");
      const live = document.getElementById("kelas-live");
      if (live) live.textContent = "Waktu tahap ini habis.";
      const btn = document.getElementById("timer-toggle");
      if (btn) btn.textContent = "▶ Mulai";
    }
  }
  function resetTimer(kind) {
    const k = ui();
    clearInterval(tick);
    tick = null;
    k.timer = { remaining: minutesFor(kind, k.stage) * 60, running: false, endAt: 0 };
  }

  // ---------- Halaman pengaturan ----------
  App.pages.kelas = function (kind, id) {
    if (kind && id) return presentation(kind, id);
    const names = App.state.kelasNama || "";
    const k = ui();
    const groups = k.groups
      ? `<div class="grid grid-3" style="margin-top:12px">${k.groups
          .map((g, i) => `<div class="card"><h3>Kelompok ${i + 1}</h3><ol>${g.map((n) => `<li>${esc(n)}</li>`).join("")}</ol></div>`)
          .join("")}</div>`
      : "";
    const card = (kind2, item) =>
      `<a class="card card-link ${kind2 === "disc" ? "teal" : "accent"}" href="#/kelas/${kind2}/${encodeURIComponent(item.id)}"><span class="chip info">${kind2 === "disc" ? "Discovery" : "Inquiry"}</span><h3 style="margin-top:8px">${esc(item.judul)}</h3><p class="small muted">${esc(item.ringkas)}</p></a>`;
    return `<div class="page-head"><h1>Mode Kelas</h1>
      <p>Tampilan proyektor untuk memimpin pembelajaran di kelas SD: teks besar, satu tahap sintaks per layar, kartu petunjuk dibuka satu per satu, kunci jawaban dapat disembunyikan, dan timer per tahap. Navigasi: tombol ←/→, Esc untuk keluar.</p></div>
      <section class="stack"><h2>Pilih kegiatan</h2>
        <div class="grid grid-3">${App.missions().map((m) => card("disc", m)).join("")}${App.investigations().map((i) => card("inq", i)).join("")}</div></section>
      <section class="card" style="margin-top:24px" aria-labelledby="acak-title"><h2 id="acak-title">Pengacak kelompok</h2>
        <form data-handler="acak-kelompok"><div class="grid grid-2">
          <div class="field"><label for="acak-nama">Nama peserta didik (satu per baris)</label><textarea id="acak-nama" name="nama" rows="6">${esc(names)}</textarea></div>
          <div class="field"><label for="acak-jumlah">Jumlah kelompok</label><input id="acak-jumlah" type="number" name="jumlah" min="2" max="12" value="${esc(App.state.kelasKelompok || 4)}">
            <span class="hint">Nama dibagi rata secara acak. Daftar nama tersimpan di perangkat ini.</span></div></div>
          <button class="btn" type="submit">🎲 Acak kelompok</button></form>${groups}</section>`;
  };

  App.forms["acak-kelompok"] = function (form, fd) {
    const names = App.lines(fd.get("nama"));
    const n = Math.round(Number(fd.get("jumlah")));
    if (!(n >= 2)) return App.toast("Jumlah kelompok minimal 2.", true);
    if (names.length < n) return App.toast("Jumlah nama harus minimal sama dengan jumlah kelompok.", true);
    App.state.kelasNama = names.join("\n");
    App.state.kelasKelompok = n;
    App.save();
    const groups = Array.from({ length: n }, () => []);
    C.shuffle(names).forEach((nm, i) => groups[i % n].push(nm));
    ui().groups = groups;
    App.render({ focusSel: "#acak-title" });
  };

  // ---------- Tampilan presentasi ----------
  function reveal(items, count, render) {
    const shown = items.slice(0, count).map(render).join("");
    const hidden = items.length - count;
    return `<div class="clue-grid big">${shown}</div>${
      hidden > 0 ? `<button type="button" class="btn" data-action="kelas-reveal" id="kelas-reveal">Buka berikutnya (${hidden} tersisa)</button>` : '<p class="muted">Semua sudah dibuka.</p>'
    }`;
  }
  const keyBtn = (on) => `<button type="button" class="btn btn-ghost" id="kelas-key" data-action="kelas-key" aria-pressed="${on}">${on ? "🙈 Sembunyikan kunci" : "🔑 Tampilkan kunci"}</button>`;

  function discBody(m, n, k) {
    switch (n) {
      case 1:
        return `${m.id === "rahasia-garuda" ? '<p class="alert alert-info">Ajak peserta didik mengamati lambang Garuda Pancasila yang terpasang di kelas.</p>' : ""}${m.narasi.map((p) => `<p>${esc(p)}</p>`).join("")}<p><strong>Apa yang kamu amati?</strong></p>`;
      case 2:
        return `<p><strong>Ayo bertanya!</strong></p><ul>${m.pemantik.map((q) => `<li>${esc(q)}</li>`).join("")}</ul><p>Tuliskan dugaanmu di LKPD.</p>`;
      case 3:
        return reveal(m.clues, k.reveal, (c) => `<div class="clue open"><div class="clue-title"><span class="clue-ikon" aria-hidden="true">${esc(c.ikon || "❔")}</span>${esc(c.judul)}</div><p>${esc(c.isi)}</p></div>`);
      case 4:
        return `<p><strong>${esc(m.matching.instruksi)}</strong></p><ol>${m.matching.items
          .map((it) => `<li>${esc(it.teks)}${k.key ? ` → <strong>${esc((m.matching.options.find((o) => String(o.value) === String(it.key)) || {}).label || it.key)}</strong>` : " → …"}</li>`)
          .join("")}</ol>${keyBtn(k.key)}`;
      case 5:
        return `<p><strong>Bandingkan dugaanmu dengan data.</strong></p><ul><li>Terbukti?</li><li>Terbukti sebagian?</li><li>Tidak terbukti? Apa buktinya?</li></ul>`;
      default:
        return `<p><strong>Apa kesimpulan kita?</strong></p>${k.key ? `<ul>${m.konsep.map((c) => `<li>${esc(c)}</li>`).join("")}</ul><p class="alert alert-ok">${esc(m.kesimpulanModel)}</p>` : ""}${keyBtn(k.key)}`;
    }
  }

  function inqBody(inv, n, k) {
    switch (n) {
      case 1:
        return `${inv.fenomena.map((p) => `<p>${esc(p)}</p>`).join("")}<p><strong>Apa yang kamu ketahui tentang hak dan kewajiban di sini?</strong></p>`;
      case 2:
        return `<p><strong>Rumusan masalah mana yang paling baik untuk diselidiki?</strong></p><ol type="A">${inv.rumusanOpsi
          .map((o) => `<li>${esc(o.teks)}${k.key ? ` <span class="chip ${o.kategori === "baik" ? "ok" : "warn"}">${o.kategori === "baik" ? "Tepat" : "Kurang tepat"}</span>` : ""}</li>`)
          .join("")}</ol>${keyBtn(k.key)}`;
      case 3:
        return `<p><strong>Tuliskan jawaban sementara (hipotesis).</strong></p><p class="alert alert-info">Jika …, maka …</p>`;
      case 4:
        return reveal(inv.sumber, k.reveal, (d) => `<div class="clue open"><div class="clue-title"><span class="chip info">${esc(d.jenis)}</span>${esc(d.judul)}</div><p>${esc(d.isi)}</p></div>`);
      case 5:
        return `<p><strong>Hak atau kewajiban?</strong></p><ol>${inv.klasifikasi
          .map((x) => `<li>${esc(x.teks)}${k.key ? ` → <strong>${x.key === "hak" ? "Hak" : "Kewajiban"}</strong>` : " → …"}</li>`)
          .join("")}</ol>${keyBtn(k.key)}`;
      default:
        return `<p><strong>Apa kesimpulan kita? Apa yang akan kita lakukan?</strong></p>${k.key ? `<p class="alert alert-ok">${esc(inv.kesimpulanModel)}</p><p><strong>Contoh aksi:</strong> ${esc(inv.aksi)}</p>` : ""}${keyBtn(k.key)}`;
    }
  }

  function presentation(kind, id) {
    const item = getItem(kind, id);
    if (!item || (kind !== "disc" && kind !== "inq")) return App.pages.notfound();
    const k = ui();
    if (k.for !== kind + ":" + id) {
      Object.assign(k, { for: kind + ":" + id, stage: 1, reveal: 0, key: false });
      resetTimer(kind);
    }
    const syntax = syntaxOf(kind);
    const s = syntax[k.stage - 1];
    const body = kind === "inq" ? inqBody(item, k.stage, k) : discBody(item, k.stage, k);
    const sec = remaining(k.timer);
    if (k.timer.running && !tick) tick = setInterval(paintTimer, 500);
    return `<div class="kelas">
      <div class="kelas-top"><div><p class="small">${kind === "inq" ? "Inquiry" : "Discovery"} · ${esc(item.judul)} · Tahap ${k.stage}/${syntax.length}</p><h1 id="kelas-title" tabindex="-1">${esc(s.nama)}</h1></div>
        <div class="kelas-timer-box"><span id="kelas-timer" class="timer${sec <= 30 ? " low" : ""}" role="timer" aria-label="Sisa waktu tahap">${fmt(sec)}</span>
          <div class="row"><button type="button" class="btn btn-sm" id="timer-toggle" data-action="kelas-timer" data-op="toggle">${k.timer.running ? "⏸ Jeda" : "▶ Mulai"}</button>
          <button type="button" class="btn btn-ghost btn-sm" id="timer-add" data-action="kelas-timer" data-op="add">+1 menit</button>
          <button type="button" class="btn btn-ghost btn-sm" id="timer-reset" data-action="kelas-timer" data-op="reset" aria-label="Atur ulang timer">↺</button></div></div></div>
      <p class="kelas-siswa"><strong>Aktivitas siswa:</strong> ${esc(s.siswa)}</p>
      <div class="kelas-body">${body}</div>
      <p id="kelas-live" class="sr-only" aria-live="polite"></p>
      ${navigator.maxTouchPoints > 0 ? '<p class="small muted" style="margin:8px 0 0">Geser layar ke kiri/kanan untuk pindah tahap.</p>' : ""}
      <details class="kelas-guru"><summary>Catatan guru</summary><p>${esc(s.guru)}</p></details>
      <div class="kelas-nav row-between">
        <button type="button" class="btn btn-secondary" data-action="kelas-stage" data-dir="-1" aria-label="Tahap sebelumnya" ${k.stage === 1 ? "disabled" : ""}>← <span class="kn-full">Tahap sebelumnya</span><span class="kn-short">Sebelumnya</span></button>
        <div class="row">${fsSupported() ? '<button type="button" class="btn btn-ghost" data-action="kelas-fullscreen">⛶ Layar penuh</button>' : ""}<a class="btn btn-ghost" href="#/kelas">✕ Keluar</a></div>
        <button type="button" class="btn" data-action="kelas-stage" data-dir="1" aria-label="Tahap berikutnya" ${k.stage === syntax.length ? "disabled" : ""}><span class="kn-full">Tahap berikutnya</span><span class="kn-short">Berikutnya</span> →</button>
      </div></div>`;
  }

  function remainingClues() {
    const m = location.hash.match(/^#\/kelas\/(disc|inq)\/(.+)$/);
    const item = m && getItem(m[1], decodeURIComponent(m[2]));
    if (!item) return 0;
    return (m[1] === "inq" ? item.sumber : item.clues).length - ui().reveal;
  }

  function currentKind() {
    const m = location.hash.match(/^#\/kelas\/(disc|inq)\//);
    return m && m[1];
  }

  function goStage(dir) {
    const kind = currentKind();
    if (!kind) return;
    const k = ui();
    const next = k.stage + dir;
    if (next < 1 || next > syntaxOf(kind).length) return;
    Object.assign(k, { stage: next, reveal: 0, key: false });
    resetTimer(kind);
    App.render({ focusSel: "#kelas-title" });
    const body = document.querySelector(".kelas-body");
    if (body && App.motionOK()) body.classList.add(dir > 0 ? "slide-next" : "slide-prev");
  }

  App.actions["kelas-stage"] = (el) => goStage(Number(el.dataset.dir));
  App.actions["kelas-reveal"] = () => {
    ui().reveal += 1;
    // Setelah kartu terakhir dibuka tombolnya hilang, jadi fokus pindah ke judul tahap.
    App.render({ focusSel: remainingClues() > 0 ? "#kelas-reveal" : "#kelas-title" });
  };
  App.actions["kelas-key"] = () => {
    const k = ui();
    k.key = !k.key;
    App.render({ focusSel: "#kelas-key" });
  };
  App.actions["kelas-timer"] = (el) => {
    const k = ui();
    const t = k.timer;
    const op = el.dataset.op;
    if (op === "toggle") {
      if (t.running) {
        t.remaining = remaining(t);
        t.running = false;
      } else if (t.remaining > 0) {
        t.endAt = Date.now() + t.remaining * 1000;
        t.running = true;
      }
    } else if (op === "add") {
      if (t.running) t.endAt += 60000;
      else t.remaining += 60;
    } else if (op === "reset") {
      resetTimer(currentKind() || "disc");
    }
    App.render({ focusSel: { toggle: "#timer-toggle", add: "#timer-add", reset: "#timer-reset" }[op] });
  };
  // Safari iPad memakai awalan webkit; Safari iPhone tidak mendukung layar penuh untuk halaman, jadi tombolnya disembunyikan.
  function fsSupported() {
    const el = document.documentElement;
    return Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
  }
  App.actions["kelas-fullscreen"] = () => {
    const d = document;
    const el = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      const p = req && req.call(el);
      if (p && p.catch) p.catch(() => App.toast("Layar penuh tidak diizinkan browser.", true));
    }
  };

  // Geser kiri/kanan di layar sentuh untuk pindah tahap.
  let touchStart = null;
  document.addEventListener("touchstart", (e) => {
    if (!currentKind() || e.touches.length !== 1) return;
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (!touchStart || !currentKind()) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    const fast = Date.now() - touchStart.t < 700;
    touchStart = null;
    if (fast && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest("input, textarea, select, .table-wrap")) goStage(dx < 0 ? 1 : -1);
  }, { passive: true });

  App.onKey = function (e) {
    if (!currentKind()) return false;
    const tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return false;
    if (e.key === "ArrowRight") goStage(1);
    else if (e.key === "ArrowLeft") goStage(-1);
    else if (e.key === "Escape" && !document.fullscreenElement) location.hash = "#/kelas";
    else return false;
    e.preventDefault();
    return true;
  };
})();
