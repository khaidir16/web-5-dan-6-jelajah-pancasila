/* Fondasi aplikasi: penyimpanan, helper UI, TTS, dan registri halaman/aksi. */
(function () {
  "use strict";
  const C = window.Core;
  const D = window.DATA;
  const esc = C.esc;
  const KEY = "jelajah.v1";
  const DOSEN_KEY = "jelajah.dosen.v1";
  // Nilai disimpan terpisah agar tetap tersimpan walau data portofolio mahasiswa memenuhi penyimpanan.
  const GRADES_KEY = "jelajah.dosen.nilai.v1";

  const App = (window.App = {
    C,
    D,
    esc,
    pages: {},
    forms: {},
    actions: {},
    changes: {},
    inputs: {},
    ui: {
      discStage: {},
      inqStage: {},
      quiz: null,
      refTab: "refleksi",
      materiTab: "discovery",
      dosenTab: "penilaian",
      lkpd: { type: "disc", missionId: D.MISSIONS[0].id, invId: D.INVESTIGATIONS[0].id, filled: false },
    },
  });

  function defaultState() {
    return {
      version: C.SCHEMA_VERSION,
      profile: { nama: "", nim: "", kelas: "", prodi: "PGSD" },
      settings: { scale: 1, contrast: false, motion: false, ttsRate: 0.95 },
      disc: {},
      inq: {},
      konten: { missions: [], investigations: [] },
      quiz: { attempts: [] },
      refleksi: { answers: {}, savedAt: null },
      sikap: { self: {}, savedAt: null, peers: [] },
      feedback: null,
      drafts: {},
      updatedAt: null,
    };
  }

  function merge(base, incoming) {
    const out = Object.assign(base, incoming || {});
    const fresh = defaultState();
    for (const k of ["profile", "settings", "quiz", "refleksi", "sikap"]) {
      out[k] = Object.assign(fresh[k], (incoming && incoming[k]) || {});
    }
    for (const k of ["disc", "inq", "drafts"]) if (!out[k] || typeof out[k] !== "object") out[k] = {};
    if (!out.konten || typeof out.konten !== "object") out.konten = {};
    for (const k of ["missions", "investigations"]) if (!Array.isArray(out.konten[k])) out.konten[k] = [];
    // Konten kustom dari berkas luar hanya diterima bila strukturnya valid; soal cek bawaan tidak berlaku untuk konten kustom.
    const valid = (fn) => (x) => {
      try {
        return fn(x).ok;
      } catch {
        return false;
      }
    };
    out.konten.missions = out.konten.missions.filter(valid(C.validateCustomMission)).map((m) => Object.assign({}, m, { cek: undefined }));
    out.konten.investigations = out.konten.investigations.filter(valid(C.validateCustomInvestigation)).map((i) => Object.assign({}, i, { cek: undefined }));
    if (!Array.isArray(out.quiz.attempts)) out.quiz.attempts = [];
    if (!Array.isArray(out.sikap.peers)) out.sikap.peers = [];
    return out;
  }

  function readJSON(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      App.toast("Gagal menyimpan: penyimpanan browser penuh atau diblokir.", true);
      return false;
    }
  }

  App.defaultState = defaultState;
  App.mergeState = (incoming) => merge(defaultState(), incoming);
  App.state = merge(defaultState(), readJSON(KEY));
  const dosenRaw = readJSON(DOSEN_KEY) || {};
  App.dosen = { students: dosenRaw.students || {}, grades: readJSON(GRADES_KEY) || dosenRaw.grades || {} };
  App.dosenFull = {};

  App.save = function () {
    App.state.updatedAt = new Date().toISOString();
    App.requestPersist();
    if (App.checkBadges) App.checkBadges();
    return writeJSON(KEY, App.state);
  };
  App.saveDosen = () => {
    const graded = writeJSON(GRADES_KEY, App.dosen.grades);
    return writeJSON(DOSEN_KEY, { students: App.dosen.students }) && graded;
  };
  App.resetState = function () {
    const settings = App.state.settings;
    App.state = defaultState();
    App.state.settings = settings;
    App.save();
  };
  App.storageBytes = function () {
    let total = 0;
    for (const k of [KEY, DOSEN_KEY, GRADES_KEY]) total += (localStorage.getItem(k) || "").length;
    return total;
  };

  App.now = () => new Date().toISOString();
  App.today = () => new Date().toISOString().slice(0, 10);

  // ---------- Draf otomatis ----------
  let draftTimer = null;
  App.draft = (formKey, name) => (App.state.drafts[formKey] || {})[name];
  App.setDraft = function (formKey, name, value) {
    (App.state.drafts[formKey] = App.state.drafts[formKey] || {})[name] = value;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(App.save, 400);
  };
  App.clearDraft = function (formKey) {
    delete App.state.drafts[formKey];
  };
  /** Nilai tersimpan lebih diutamakan daripada draf, lalu nilai bawaan. */
  App.val = function (formKey, name, saved, fallback) {
    if (saved !== undefined && saved !== null) return saved;
    const d = App.draft(formKey, name);
    return d !== undefined ? d : fallback || "";
  };

  // ---------- Komponen form ----------
  let fieldSeq = 0;
  App.textarea = function (name, label, value, opts) {
    const o = opts || {};
    const id = "f-" + name + "-" + ++fieldSeq;
    return `<div class="field"><label for="${id}">${esc(label)}${o.required ? ' <span aria-hidden="true" class="muted">*</span>' : ""}</label>${
      o.hint ? `<span class="hint" id="${id}-h">${esc(o.hint)}</span>` : ""
    }<textarea id="${id}" name="${name}" rows="${o.rows || 4}" ${o.required ? "required" : ""} ${o.hint ? `aria-describedby="${id}-h"` : ""} ${
      o.readonly ? "readonly" : "data-draft"
    } ${o.placeholder ? `placeholder="${esc(o.placeholder)}"` : ""}>${esc(value || "")}</textarea></div>`;
  };
  App.input = function (name, label, value, opts) {
    const o = opts || {};
    const id = "f-" + name + "-" + ++fieldSeq;
    return `<div class="field"><label for="${id}">${esc(label)}${o.required ? ' <span aria-hidden="true" class="muted">*</span>' : ""}</label>${
      o.hint ? `<span class="hint" id="${id}-h">${esc(o.hint)}</span>` : ""
    }<input id="${id}" type="${o.type || "text"}" name="${name}" value="${esc(value || "")}" ${o.required ? "required" : ""} ${
      o.hint ? `aria-describedby="${id}-h"` : ""
    } ${o.draft === false ? "" : "data-draft"} ${o.placeholder ? `placeholder="${esc(o.placeholder)}"` : ""} ${o.autocomplete ? `autocomplete="${o.autocomplete}"` : ""}></div>`;
  };
  App.silaChecks = function (name, selected, legend) {
    const set = new Set((selected || []).map(Number));
    return `<fieldset><legend>${esc(legend)}</legend>${D.SILA.map(
      (s) => `<label class="check"><input type="checkbox" name="${name}" value="${s.n}" ${set.has(s.n) ? "checked" : ""}><span>${s.ikon} <strong>Sila ${s.n}</strong> — ${esc(s.nama)}</span></label>`
    ).join("")}</fieldset>`;
  };
  App.silaChips = (list) => (list || []).map((n) => `<span class="chip gold" title="${esc(D.SILA[n - 1].nama)}">Sila ${n}</span>`).join(" ");
  App.progressBar = (done, total, label) => {
    const pct = total ? Math.round((done / total) * 100) : 0;
    return `<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${esc(label || "Progres")}"><span style="width:${pct}%"></span></div>`;
  };
  App.lines = (text) => String(text || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

  App.stepper = function (syntax, access, current, action, id) {
    return `<ol class="stepper" aria-label="Tahapan sintaks">${syntax
      .map((s, i) => {
        const a = access[i];
        const cls = [a.done ? "done" : "", current === s.n ? "current" : ""].join(" ");
        return `<li><button type="button" class="${cls}" data-action="${action}" data-id="${esc(id)}" data-stage="${s.n}" ${a.available ? "" : "disabled"} ${
          current === s.n ? 'aria-current="step"' : ""
        }><span class="num" aria-hidden="true">${a.done ? "✓" : s.n}</span><span>${esc(s.nama)}${a.available ? "" : ' <span aria-hidden="true">🔒</span><span class="sr-only">(terkunci)</span>'}${
          a.done ? '<span class="sr-only">(selesai)</span>' : ""
        }</span></button></li>`;
      })
      .join("")}</ol>`;
  };
  App.pickStage = function (total, access, chosen) {
    if (chosen && access[chosen - 1] && access[chosen - 1].available) return chosen;
    const open = access.find((a) => a.available && !a.done);
    return open ? open.n : total;
  };
  App.stageIntro = function (syntax, n, total, model) {
    const s = syntax[n - 1];
    return `<p class="muted small">${model} · Tahap ${n} dari ${total}</p><h2 id="stage-title" tabindex="-1">${esc(s.nama)}</h2>
      <div class="alert alert-info small"><strong>Peran guru:</strong> ${esc(s.guru)}<br><strong>Aktivitas siswa:</strong> ${esc(s.siswa)}</div>`;
  };
  App.speakBtn = (targetId) => `<button type="button" class="btn btn-ghost btn-sm" data-action="speak" data-target="${targetId}" aria-pressed="false">🔊 Bacakan</button>`;

  // ---------- Notifikasi & unduhan ----------
  let toastTimer = null;
  App.toast = function (msg, isError) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "toast show" + (isError ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.className = "toast"), 3500);
  };
  // ---------- Platform (beberapa perilaku iOS berbeda dari Android/desktop) ----------
  const ua = navigator.userAgent || "";
  App.platform = {
    ios: /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    android: /Android/i.test(ua),
    standalone: navigator.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches),
  };

  /** Minta penyimpanan permanen agar data tidak dihapus otomatis oleh browser saat ruang penyimpanan sempit. */
  App.requestPersist = function () {
    if (App.persistAsked || !(navigator.storage && navigator.storage.persist)) return;
    App.persistAsked = true;
    navigator.storage.persist().catch(() => {});
  };

  /** Safari menghapus data situs yang tidak dibuka 7 hari kecuali situs dipasang di layar utama. */
  App.iosStorageNote = () =>
    App.platform.ios && !App.platform.standalone
      ? `<p class="alert alert-warn small" id="ios-storage"><strong>Pengguna iPhone/iPad:</strong> Safari dapat menghapus data website yang tidak dibuka selama 7 hari. Pasang JELAJAH di Layar Utama dan ekspor portofolio secara berkala sebagai cadangan.</p>`
      : "";

  App.download = function (filename, content, mime) {
    const blob = new Blob([content], { type: mime || "application/octet-stream" });
    // Aplikasi iOS yang dipasang di layar utama tidak selalu bisa mengunduh lewat tautan; pakai lembar Bagikan.
    if (App.platform.ios && App.platform.standalone && typeof File === "function" && navigator.canShare) {
      const file = new File([blob], filename, { type: blob.type });
      if (navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: filename }).catch(() => {});
        return;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  App.slug = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "tanpa-nama";
  App.readFile = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });

  // ---------- Pengaturan tampilan ----------
  App.applySettings = function () {
    const s = App.state.settings;
    const root = document.documentElement;
    root.style.setProperty("--scale", String(s.scale || 1));
    root.classList.toggle("contrast", Boolean(s.contrast));
    root.classList.toggle("reduce-motion", Boolean(s.motion));
  };

  // ---------- Bacakan (Web Speech API, tanpa server) ----------
  let speakingBtn = null;
  function resetSpeakBtn() {
    if (speakingBtn) {
      speakingBtn.setAttribute("aria-pressed", "false");
      speakingBtn.textContent = "🔊 Bacakan";
    }
    speakingBtn = null;
  }
  App.speak = function (text, btn) {
    if (!("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance !== "function") {
      App.toast("Browser ini tidak mendukung fitur bacakan.", true);
      return;
    }
    const synth = window.speechSynthesis;
    const wasSame = speakingBtn === btn;
    synth.cancel();
    resetSpeakBtn();
    if (wasSame) return;
    // Kalimat dibacakan satu per satu: utterance panjang sering terpotong di Chrome.
    const parts = String(text).split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return;
    const voice = synth.getVoices().find((v) => /^(id|in)[-_]/i.test(v.lang));
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = voice ? voice.lang : "id-ID";
      if (voice) u.voice = voice;
      u.rate = Number(App.state.settings.ttsRate) || 0.95;
      if (i === parts.length - 1) u.onend = resetSpeakBtn;
      u.onerror = resetSpeakBtn;
      synth.speak(u);
    });
    speakingBtn = btn;
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "⏹ Hentikan";
  };
  App.stopSpeaking = function () {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    resetSpeakBtn();
  };

  // ---------- Konten bawaan + konten kustom milik state tertentu ----------
  App.missions = (s) => D.MISSIONS.concat(((s || App.state).konten || {}).missions || []);
  App.investigations = (s) => D.INVESTIGATIONS.concat(((s || App.state).konten || {}).investigations || []);
  App.findMission = (id, s) => App.missions(s).find((m) => m.id === id);
  App.findInv = (id, s) => App.investigations(s).find((i) => i.id === id);

  // ---------- Ringkasan progres (dipakai mahasiswa & dosen) ----------
  App.stagesDone = (x) => {
    const m = {};
    for (let i = 1; i <= 6; i += 1) m[i] = !!(x && x["s" + i]);
    return m;
  };
  App.summary = function (s) {
    const count = (list, store) => {
      let done = 0;
      let complete = 0;
      for (const it of list) {
        const n = C.countDone(App.stagesDone(store[it.id]), 6);
        done += n;
        if (n === 6) complete += 1;
      }
      return { done, total: list.length * 6, complete };
    };
    const disc = count(App.missions(s), s.disc || {});
    const inq = count(App.investigations(s), s.inq || {});
    const scores = (s.quiz.attempts || []).map((a) => a.score);
    const quizBest = scores.length ? Math.max(...scores) : null;
    const refFilled = D.REFLECTION.filter((r) => String((s.refleksi.answers || {})[r.id] || "").trim()).length;
    const att = C.attitudeScore(D.ATTITUDE, D.DIMENSIONS, s.sikap.self);
    return {
      discDone: disc.done,
      discTotal: disc.total,
      missionsComplete: disc.complete,
      inqDone: inq.done,
      inqTotal: inq.total,
      invComplete: inq.complete,
      quizBest,
      quizCount: scores.length,
      refFilled,
      attitude: att,
      peers: (s.sikap.peers || []).length,
    };
  };

  // ---------- Komponen visual ----------
  /** Cincin progres SVG; teks "x/y" tetap terbaca oleh pembaca layar dan uji. */
  App.ring = function (done, total, label, tone) {
    const r = 30;
    const c = 2 * Math.PI * r;
    const pct = total ? Math.min(1, done / total) : 0;
    return `<svg class="ring ${tone || ""}" viewBox="0 0 76 76" role="img" aria-label="${esc(label)}: ${done} dari ${total}">
      <circle class="bg" cx="38" cy="38" r="${r}"/><circle class="fg" cx="38" cy="38" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct)).toFixed(1)}" transform="rotate(-90 38 38)"/>
      <text x="38" y="45" text-anchor="middle">${Math.round(pct * 100)}%</text></svg>`;
  };
  App.stageDots = (st, total) => `<span class="dots" aria-hidden="true">${Array.from({ length: total || 6 }, (_, i) => `<i class="${st && st["s" + (i + 1)] ? "on" : ""}"></i>`).join("")}</span>`;

  /** Animasi hanya berjalan bila pengguna tidak memilih "kurangi animasi" di aplikasi maupun di sistem. */
  App.motionOK = () => !App.state.settings.motion && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /** Konfeti singkat saat kegiatan tuntas; dilewati bila pengguna memilih kurangi animasi. */
  App.celebrate = function () {
    if (!App.motionOK() || document.querySelector(".confetti")) return;
    const box = document.createElement("div");
    box.className = "confetti";
    box.setAttribute("aria-hidden", "true");
    const colors = ["#0f766e", "#14b8a6", "#f97316", "#f2c94c", "#c2410c", "#1d4ed8"];
    for (let i = 0; i < 60; i += 1) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "vw";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 0.5 + "s";
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3200);
  };

  // ---------- Lencana pencapaian ----------
  App.badges = function (s) {
    const done = (store, id) => C.countDone(App.stagesDone((store || {})[id]), 6) === 6;
    const list = [];
    D.MISSIONS.forEach((m) => list.push({ ikon: m.ikon, nama: m.lencana || "Penemu " + m.tema, syarat: "Tuntaskan misi “" + m.judul + "”", ok: done(s.disc, m.id) }));
    D.INVESTIGATIONS.forEach((i) => list.push({ ikon: i.ikon, nama: i.lencana || "Peneliti " + i.lingkungan, syarat: "Tuntaskan penyelidikan “" + i.judul + "”", ok: done(s.inq, i.id) }));
    const scores = (s.quiz.attempts || []).map((a) => Number(a.score) || 0);
    const cek = Object.values(s.disc || {}).concat(Object.values(s.inq || {})).some((st) => st && st.cek && st.cek.correct === st.cek.total);
    const revisi = Object.values(s.disc || {}).some((st) => st && st.s5 && st.s5.verdict && st.s5.verdict !== "terbukti") || Object.values(s.inq || {}).some((st) => st && st.s5 && st.s5.verdict && st.s5.verdict !== "diterima");
    const refl = D.REFLECTION.every((r) => String((s.refleksi.answers || {})[r.id] || "").trim());
    list.push({ ikon: "🏆", nama: "Juara Kuis", syarat: "Raih nilai kuis ≥ KKM " + D.QUIZ_KKM, ok: scores.some((x) => x >= D.QUIZ_KKM) });
    list.push({ ikon: "💡", nama: "Paham Betul", syarat: "Jawab benar semua cek pemahaman di satu kegiatan", ok: cek });
    list.push({ ikon: "🔍", nama: "Jujur pada Data", syarat: "Merevisi dugaan/hipotesis karena data berkata lain", ok: revisi });
    list.push({ ikon: "💭", nama: "Pembelajar Reflektif", syarat: "Isi semua pertanyaan refleksi", ok: refl });
    return list;
  };
  /** Catat lencana yang sudah diraih; lencana baru ditampilkan sebagai popup. */
  App.checkBadges = function (silent) {
    const earned = App.badges(App.state).filter((b) => b.ok);
    if (!Array.isArray(App.state.badgesSeen) || silent) {
      App.state.badgesSeen = earned.map((b) => b.nama);
      return;
    }
    const fresh = earned.filter((b) => !App.state.badgesSeen.includes(b.nama));
    if (!fresh.length) return;
    App.state.badgesSeen = App.state.badgesSeen.concat(fresh.map((b) => b.nama));
    fresh.forEach((b, i) => setTimeout(() => App.showBadge(b), i * 1200));
  };
  App.showBadge = function (b) {
    const el = document.createElement("div");
    el.className = "badge-pop";
    el.setAttribute("role", "status");
    el.innerHTML = `<span class="medal" aria-hidden="true">${esc(b.ikon)}</span><span><small>Lencana baru!</small><strong>${esc(b.nama)}</strong></span>`;
    document.body.appendChild(el);
    App.celebrate();
    setTimeout(() => el.remove(), 4300);
  };

  App.badgeGrid = (list) =>
    `<div class="badges">${list
      .map((b) => `<div class="badge ${b.ok ? "" : "locked"}" title="${esc(b.syarat)}"><div class="medal" aria-hidden="true">${esc(b.ikon)}</div><strong>${esc(b.nama)}</strong><span>${b.ok ? "Diraih ✓" : esc(b.syarat)}</span></div>`)
      .join("")}</div>`;

  // ---------- Foto lampiran (dikompres di browser) ----------
  App.PHOTO_MAX = 640;
  App.PHOTO_LIMIT = 6;
  App.STORAGE_WARN = 4 * 1024 * 1024;
  App.isPhoto = (src) => typeof src === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src);
  App.compressImage = function (file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//.test(file.type)) return reject(new Error("Berkas bukan gambar."));
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const size = C.fitWithin(img.naturalWidth, img.naturalHeight, App.PHOTO_MAX);
        const canvas = document.createElement("canvas");
        canvas.width = size.w;
        canvas.height = size.h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, size.w, size.h);
        ctx.drawImage(img, 0, 0, size.w, size.h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", 0.6));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Gambar tidak dapat dibaca."));
      };
      img.src = url;
    });
  };
  App.photoTag = (src, alt) => (App.isPhoto(src) ? `<img class="thumb" src="${src}" alt="${esc(alt)}" loading="lazy">` : "");

  // ---------- Cek pemahaman singkat di akhir misi/penyelidikan ----------
  const LETTERS = ["A", "B", "C", "D", "E"];
  App.cekBlock = function (kind, item, st) {
    if (!item || !Array.isArray(item.cek) || !item.cek.length) return "";
    const res = st && st.cek;
    const detail = res ? C.scoreQuiz(item.cek, res.answers).detail : [];
    const qs = item.cek
      .map((q, i) => {
        const d = detail.find((x) => x.id === q.id);
        return `<fieldset style="margin-bottom:10px"><legend><strong>${i + 1}.</strong> ${esc(q.soal)}</legend>${q.opsi
          .map((o, k) => {
            const cls = res ? (k === q.answer ? "correct" : d && d.chosen === k ? "wrong" : "") : "";
            return `<label class="option ${cls}"><input type="radio" name="${q.id}" value="${k}" id="cek-${q.id}-${k}" ${res && Number(res.answers[q.id]) === k ? "checked" : ""}><span><strong>${LETTERS[k]}.</strong> ${esc(o)}</span></label>`;
          })
          .join("")}</fieldset>`;
      })
      .join("");
    const summary = res
      ? `<p class="alert ${res.score >= 66 ? "alert-ok" : "alert-warn"}" role="status">Skor cek pemahaman: <strong>${res.correct}/${res.total}</strong> (percobaan ke-${res.tries}). ${res.score >= 66 ? "Bagus!" : "Baca lagi kesimpulan di atas, lalu coba lagi."}</p>`
      : "";
    return `<section class="card" style="margin-top:16px" aria-labelledby="cek-title"><h3 id="cek-title">Cek pemahaman</h3>
      <p class="small muted">Tiga soal singkat untuk memastikan konsep sudah dipahami.</p>${summary}
      <form data-handler="cek" data-kind="${kind}" data-id="${esc(item.id)}">${qs}<button class="btn btn-secondary" type="submit">${res ? "Kirim ulang" : "Periksa jawaban"}</button></form></section>`;
  };
  App.forms.cek = function (form, fd) {
    const kind = form.dataset.kind;
    const id = form.dataset.id;
    const item = kind === "disc" ? App.findMission(id) : App.findInv(id);
    if (!item) return;
    const answers = {};
    for (const q of item.cek) {
      const v = fd.get(q.id);
      if (v === null) return App.toast("Jawab semua soal cek pemahaman.", true);
      answers[q.id] = Number(v);
    }
    const r = C.scoreQuiz(item.cek, answers);
    const st = (App.state[kind][id] = App.state[kind][id] || {});
    st.cek = { answers, correct: r.correct, total: r.total, score: r.score, tries: ((st.cek && st.cek.tries) || 0) + 1, at: App.now() };
    App.save();
    App.toast(`Cek pemahaman: ${r.correct}/${r.total} benar.`);
    App.render({ focusSel: "#cek-title" });
  };

  // Kait pratinjau langsung saat mengetik, dipilih menurut handler form.
  App.draftHooks = {};
  App.onDraftInput = function (el) {
    const form = el.closest("form");
    const hook = form && App.draftHooks[form.dataset.handler];
    if (hook) hook(form, el);
  };

  App.str = (fd, name) => String(fd.get(name) || "").trim();
  App.renderDiff = function (before, after) {
    const segs = C.diffWords(before, after);
    const sum = C.summarizeDiff(segs);
    const html = segs.map((s) => (s.op === "insert" ? `<ins>${esc(s.text)}</ins>` : s.op === "delete" ? `<del>${esc(s.text)}</del>` : esc(s.text))).join("");
    return `<div class="diff" aria-label="Perbandingan jawaban awal dan revisi">${html || "<span class='muted'>(kosong)</span>"}</div>
      <p class="small muted">+${sum.added} kata ditambahkan · −${sum.removed} kata dihapus · ${Math.round(sum.changeRatio * 100)}% berubah</p>`;
  };
  App.nextBtn = (action, id, n, total) =>
    n < total ? `<button type="button" class="btn" data-action="${action}" data-id="${esc(id)}" data-stage="${n + 1}">Lanjut ke tahap ${n + 1} →</button>` : "";

  /** Pilihan pencocokan berbentuk select; hasil percobaan terakhir menandai baris benar/salah. */
  App.matchingRows = function (prefix, items, options, saved, lastResult, locked) {
    return items
      .map((it) => {
        const d = lastResult && lastResult.detail.find((x) => x.id === it.id);
        const cls = d ? (d.ok ? "correct" : "wrong") : "";
        const id = esc(`${prefix}-${it.id}`);
        const cur = saved ? saved[it.id] : undefined;
        return `<div class="match-row ${cls}"><label class="item" for="${id}">${esc(it.teks)}</label>
          <div><select id="${id}" name="${esc(it.id)}" required ${locked ? "disabled" : ""}><option value="">Pilih…</option>${options
            .map((o) => `<option value="${esc(o.value)}" ${String(cur) === String(o.value) ? "selected" : ""}>${esc(o.label)}</option>`)
            .join("")}</select>${d ? `<span class="small">${d.ok ? "✓ Benar" : "✗ Belum tepat"}</span>` : ""}${locked && it.alasan ? `<div class="small muted">${esc(it.alasan)}</div>` : ""}</div></div>`;
      })
      .join("");
  };
})();
