/*
 * Logika murni (tanpa DOM) agar dapat diuji terpisah.
 * Diadaptasi dari PRAKARSA: diff kata per kata, rubrik analitik 0–4 berbobot,
 * dan tahap berurutan yang terkunci; ditambah penilaian pencocokan/klasifikasi
 * untuk tahap pengolahan data (Discovery) dan uji hipotesis (Inquiry).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Core = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const APP_ID = "jelajah-pancasila";
  const SCHEMA_VERSION = 1;

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function uid(prefix) {
    return (prefix || "id") + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function wordCount(text) {
    return (String(text || "").trim().match(/\S+/g) || []).length;
  }

  // ---------- Diff kata per kata (LCS) ----------
  function tokenize(text) {
    return String(text || "").match(/\s+|[^\s]+/g) || [];
  }

  function diffWords(before, after) {
    const a = tokenize(before);
    const b = tokenize(after);
    const table = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; i -= 1) {
      for (let j = b.length - 1; j >= 0; j -= 1) {
        table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
      }
    }
    const segments = [];
    const push = (op, text) => {
      const last = segments[segments.length - 1];
      if (last && last.op === op) last.text += text;
      else segments.push({ op, text });
    };
    let i = 0;
    let j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        push("equal", a[i]);
        i += 1;
        j += 1;
      } else if (table[i + 1][j] >= table[i][j + 1]) {
        push("delete", a[i]);
        i += 1;
      } else {
        push("insert", b[j]);
        j += 1;
      }
    }
    while (i < a.length) push("delete", a[i++]);
    while (j < b.length) push("insert", b[j++]);
    return segments;
  }

  function summarizeDiff(segments) {
    let added = 0;
    let removed = 0;
    let kept = 0;
    for (const seg of segments) {
      const n = wordCount(seg.text);
      if (seg.op === "insert") added += n;
      else if (seg.op === "delete") removed += n;
      else kept += n;
    }
    const total = added + removed + kept;
    return { added, removed, kept, changeRatio: total === 0 ? 0 : (added + removed) / total };
  }

  // ---------- Rubrik analitik berbobot ----------
  /**
   * Level dinormalisasi terhadap level tertinggi kriterianya sendiri,
   * lalu dirata-rata berbobot menjadi nilai 0–100.
   */
  function scoreRubric(criteria, selections) {
    if (!Array.isArray(criteria) || criteria.length === 0) return { ok: false, reason: "Rubrik kosong." };
    let weighted = 0;
    let totalWeight = 0;
    const perCriterion = [];
    for (const c of criteria) {
      const selected = selections ? selections[c.id] : undefined;
      if (selected === undefined || selected === null || selected === "") {
        return { ok: false, reason: "Semua kriteria harus dipilih levelnya.", missing: c.id };
      }
      const max = Math.max(...c.levels.map((l) => l.score));
      const valid = c.levels.some((l) => l.score === Number(selected));
      if (!valid || max <= 0) return { ok: false, reason: "Level tidak dikenal pada kriteria " + c.id + "." };
      const pct = (Number(selected) / max) * 100;
      perCriterion.push({ id: c.id, score: Math.round(pct * 100) / 100 });
      weighted += pct * c.weight;
      totalWeight += c.weight;
    }
    return { ok: true, score: Math.round((weighted / totalWeight) * 100) / 100, perCriterion };
  }

  function finalScore(parts, weights) {
    let sum = 0;
    let wsum = 0;
    for (const key of Object.keys(weights)) {
      if (typeof parts[key] !== "number" || Number.isNaN(parts[key])) return null;
      sum += parts[key] * weights[key];
      wsum += weights[key];
    }
    return wsum === 0 ? null : Math.round((sum / wsum) * 100) / 100;
  }

  function letterGrade(score) {
    if (score === null || score === undefined) return "-";
    if (score >= 85) return "A";
    if (score >= 75) return "B";
    if (score >= 60) return "C";
    if (score >= 45) return "D";
    return "E";
  }

  // ---------- Kuis ----------
  function scoreQuiz(questions, answers) {
    let correct = 0;
    const detail = questions.map((q) => {
      const chosen = answers ? answers[q.id] : undefined;
      const ok = chosen !== undefined && chosen !== null && Number(chosen) === q.answer;
      if (ok) correct += 1;
      return { id: q.id, chosen: chosen === undefined || chosen === null ? null : Number(chosen), ok };
    });
    const total = questions.length;
    return { correct, total, score: total === 0 ? 0 : Math.round((correct / total) * 10000) / 100, detail };
  }

  // ---------- Pencocokan / klasifikasi ----------
  /** items: [{id, key}], answers: {id: value}. Jawaban dibandingkan sebagai string. */
  function scoreMatching(items, answers) {
    let correct = 0;
    let answered = 0;
    const detail = items.map((it) => {
      const raw = answers ? answers[it.id] : undefined;
      const chosen = raw === undefined || raw === null || raw === "" ? null : String(raw);
      if (chosen !== null) answered += 1;
      const ok = chosen !== null && chosen === String(it.key);
      if (ok) correct += 1;
      return { id: it.id, chosen, ok };
    });
    const total = items.length;
    return { correct, total, answered, complete: answered === total, allCorrect: total > 0 && correct === total, score: total === 0 ? 0 : Math.round((correct / total) * 10000) / 100, detail };
  }

  /** Ambil soal acak per level sesuai rencana, mis. {LOTS: 8, HOTS: 5}; urutan akhir ikut diacak. */
  function pickQuiz(bank, plan, rng) {
    const picked = [];
    for (const [level, n] of Object.entries(plan)) {
      picked.push(...shuffle(bank.filter((q) => q.level === level), rng).slice(0, n));
    }
    return shuffle(picked, rng);
  }

  function shuffle(list, rng) {
    const random = rng || Math.random;
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const k = Math.floor(random() * (i + 1));
      [copy[i], copy[k]] = [copy[k], copy[i]];
    }
    return copy;
  }

  // ---------- Penilaian sikap (skala 1–4) ----------
  function predicate(avg) {
    if (avg === null) return { code: "-", label: "Belum diisi" };
    if (avg >= 3.5) return { code: "SB", label: "Sangat Baik" };
    if (avg >= 2.5) return { code: "B", label: "Baik" };
    if (avg >= 1.5) return { code: "C", label: "Cukup" };
    return { code: "PB", label: "Perlu Bimbingan" };
  }

  function attitudeScore(statements, dimensions, responses) {
    const result = dimensions.map((d) => {
      const items = statements.filter((s) => s.dim === d.id);
      const values = items.map((s) => Number(responses && responses[s.id])).filter((v) => v >= 1 && v <= 4);
      const avg = values.length === items.length && items.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : null;
      return { id: d.id, label: d.label, avg, score: avg === null ? null : Math.round((avg / 4) * 10000) / 100, predicate: predicate(avg) };
    });
    const complete = result.every((r) => r.avg !== null);
    const overall = complete ? Math.round((result.reduce((a, r) => a + r.score, 0) / result.length) * 100) / 100 : null;
    return { dimensions: result, complete, overall };
  }

  // ---------- Akses tahap berurutan ----------
  function stageAccess(totalStages, doneMap) {
    const list = [];
    for (let n = 1; n <= totalStages; n += 1) {
      const done = Boolean(doneMap && doneMap[n]);
      const prevDone = n === 1 || Boolean(doneMap && doneMap[n - 1]);
      list.push({ n, done, available: done || prevDone });
    }
    return list;
  }

  function countDone(doneMap, total) {
    let n = 0;
    for (let i = 1; i <= total; i += 1) if (doneMap && doneMap[i]) n += 1;
    return n;
  }


  // ---------- Penanda keaslian (checksum, bukan kriptografi) ----------
  const SEAL_SALT = "jelajah-pancasila:seal:v1";

  /** JSON dengan kunci objek terurut agar hasilnya stabil di semua perangkat. */
  function stableStringify(value) {
    if (value === null || typeof value !== "object") return JSON.stringify(value === undefined ? null : value);
    if (Array.isArray(value)) return "[" + value.map((v) => stableStringify(v === undefined ? null : v)).join(",") + "]";
    const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
    return "{" + keys.map((k) => JSON.stringify(k) + ":" + stableStringify(value[k])).join(",") + "}";
  }

  // cyrb53 (domain publik): hash 53-bit yang cepat dan cukup untuk mendeteksi perubahan.
  function checksum(str) {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i += 1) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, "0");
  }

  /** Segel berkas: semua isi kecuali kolom `seal` itu sendiri. */
  function sealOf(obj) {
    const copy = Object.assign({}, obj);
    delete copy.seal;
    return checksum(SEAL_SALT + stableStringify(copy));
  }
  function seal(obj) {
    return Object.assign({}, obj, { seal: sealOf(obj) });
  }
  /** status: "utuh" | "berubah" | "tanpa" (berkas lama tanpa segel). */
  function checkSeal(obj) {
    if (!obj || typeof obj.seal !== "string") return "tanpa";
    return obj.seal === sealOf(obj) ? "utuh" : "berubah";
  }

  // ---------- Analitik kelas ----------
  /**
   * Analisis butir: attempts = satu percobaan per mahasiswa ({answers}).
   * Butir hanya dihitung bagi mahasiswa yang mendapat butir itu. p = indeks kesukaran (proporsi benar).
   */
  function itemAnalysis(questions, attempts) {
    return questions
      .map((q) => {
        let n = 0;
        let correct = 0;
        for (const a of attempts) {
          const ans = a && a.answers;
          const shown = a && Array.isArray(a.order) ? a.order.includes(q.id) : ans && Object.prototype.hasOwnProperty.call(ans, q.id);
          if (!shown) continue;
          n += 1;
          if (ans && Number(ans[q.id]) === q.answer && ans[q.id] !== null && ans[q.id] !== undefined) correct += 1;
        }
        return { id: q.id, n, correct, p: n ? Math.round((correct / n) * 100) / 100 : null };
      })
      .sort((x, y) => (x.p === null) - (y.p === null) || (x.p ?? 0) - (y.p ?? 0));
  }

  /** Untuk tiap kegiatan: berapa mahasiswa berhenti di tiap jumlah tahap selesai (1..total). */
  function stageDistribution(ids, stores, total) {
    return ids.map((id) => {
      const counts = new Array(total + 1).fill(0);
      let started = 0;
      for (const store of stores) {
        const st = store && store[id];
        if (!st || !Object.keys(st).length) continue;
        let n = 0;
        for (let i = 1; i <= total; i += 1) if (st["s" + i]) n += 1;
        started += 1;
        counts[n] += 1;
      }
      return { id, started, counts };
    });
  }

  function histogram(values, edges) {
    const bins = edges.map(() => 0);
    for (const v of values) {
      if (v === null || v === undefined || Number.isNaN(v)) continue;
      let idx = edges.findIndex((e) => v >= e.min && v < e.max);
      if (idx === -1 && v === edges[edges.length - 1].max) idx = edges.length - 1;
      if (idx !== -1) bins[idx] += 1;
    }
    return bins;
  }

  // ---------- Modul ajar ----------
  /** Bagi total menit sesuai bobot; hasil bulat yang jumlahnya tepat sama dengan total. */
  function allocateMinutes(total, weights) {
    const sum = weights.reduce((a, b) => a + b, 0);
    if (!sum || total <= 0) return weights.map(() => 0);
    const raw = weights.map((w) => (total * w) / sum);
    const out = raw.map(Math.floor);
    let rest = total - out.reduce((a, b) => a + b, 0);
    const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) })).sort((a, b) => b.frac - a.frac);
    for (let k = 0; rest > 0; k = (k + 1) % order.length, rest -= 1) out[order[k].i] += 1;
    return out;
  }

  // ---------- Foto lampiran ----------
  function fitWithin(w, h, max) {
    if (!(w > 0 && h > 0)) return { w: 0, h: 0 };
    const k = Math.min(1, max / Math.max(w, h));
    return { w: Math.round(w * k), h: Math.round(h * k) };
  }

  // ---------- Validasi konten kustom ----------
  const nonEmpty = (v) => typeof v === "string" && v.trim().length > 0;
  const strList = (v, min) => Array.isArray(v) && v.length >= min && v.every(nonEmpty);
  const isObj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
  // Sub-ID dipakai di atribut HTML dan selektor CSS, jadi hanya huruf, angka, _ dan -.
  const safeId = (v) => typeof v === "string" && /^[\w-]{1,40}$/.test(v);
  const objList = (v) => Array.isArray(v) && v.every(isObj);

  function validateCustomMission(m) {
    const errors = [];
    if (!isObj(m)) return { ok: false, errors: ["Data misi kosong."] };
    if (!nonEmpty(m.id) || !/^k-[\w-]+$/.test(m.id)) errors.push("ID misi kustom harus diawali “k-”.");
    for (const f of ["judul", "fase", "tema", "ringkas", "kesimpulanModel"]) if (!nonEmpty(m[f])) errors.push(`Kolom ${f} wajib diisi.`);
    if (!strList(m.narasi, 1)) errors.push("Narasi stimulus minimal 1 paragraf.");
    if (!strList(m.pemantik, 1)) errors.push("Pertanyaan pemantik minimal 1.");
    if (!objList(m.clues) || m.clues.length < 2 || !m.clues.every((c) => safeId(c.id) && nonEmpty(c.judul) && nonEmpty(c.isi))) errors.push("Kartu petunjuk minimal 2, masing-masing berjudul dan berisi.");
    const mt = isObj(m.matching) ? m.matching : {};
    const opts = objList(mt.options) ? mt.options : [];
    const values = new Set(opts.map((o) => String(o.value)));
    if (opts.length < 2 || values.size !== opts.length || !opts.every((o) => nonEmpty(String(o.value)) && nonEmpty(o.label))) errors.push("Pilihan pencocokan minimal 2 dan tidak boleh kembar.");
    if (!nonEmpty(mt.instruksi)) errors.push("Instruksi pencocokan wajib diisi.");
    if (!objList(mt.items) || mt.items.length < 3) errors.push("Butir pencocokan minimal 3.");
    else if (!mt.items.every((it) => safeId(it.id) && nonEmpty(it.teks) && values.has(String(it.key)))) errors.push("Setiap butir pencocokan harus punya jawaban yang ada di daftar pilihan.");
    if (!strList(m.konsep, 1)) errors.push("Konsep kunci minimal 1.");
    return { ok: errors.length === 0, errors };
  }

  function validateCustomInvestigation(inv) {
    const errors = [];
    if (!isObj(inv)) return { ok: false, errors: ["Data penyelidikan kosong."] };
    if (!nonEmpty(inv.id) || !/^k-[\w-]+$/.test(inv.id)) errors.push("ID penyelidikan kustom harus diawali “k-”.");
    for (const f of ["judul", "lingkungan", "fase", "ringkas", "kesimpulanModel", "aksi"]) if (!nonEmpty(inv[f])) errors.push(`Kolom ${f} wajib diisi.`);
    if (!Array.isArray(inv.sila) || !inv.sila.length || !inv.sila.every((n) => Number.isInteger(n) && n >= 1 && n <= 5)) errors.push("Pilih minimal satu sila (1–5).");
    if (!strList(inv.fenomena, 1)) errors.push("Fenomena minimal 1 paragraf.");
    if (!strList(inv.pemantik, 1)) errors.push("Pertanyaan pemantik minimal 1.");
    const ro = objList(inv.rumusanOpsi) ? inv.rumusanOpsi : [];
    if (ro.length < 2 || !ro.every((o) => safeId(o.id) && nonEmpty(o.teks) && ["baik", "kurang", "tidak"].includes(o.kategori) && nonEmpty(o.umpanBalik))) errors.push("Pilihan rumusan masalah minimal 2, lengkap dengan kategori dan umpan balik.");
    else if (ro.filter((o) => o.kategori === "baik").length !== 1) errors.push("Tepat satu rumusan masalah harus berkategori “baik”.");
    if (!objList(inv.sumber) || !inv.sumber.length || !inv.sumber.every((d) => safeId(d.id) && nonEmpty(d.jenis) && nonEmpty(d.judul) && nonEmpty(d.isi))) errors.push("Sumber data minimal 1, lengkap dengan jenis, judul, dan isi.");
    const kl = objList(inv.klasifikasi) ? inv.klasifikasi : [];
    if (kl.length < 4 || !kl.every((k) => safeId(k.id) && nonEmpty(k.teks) && ["hak", "kewajiban"].includes(k.key))) errors.push("Pernyataan klasifikasi minimal 4, masing-masing berkunci hak atau kewajiban.");
    else if (!kl.some((k) => k.key === "hak") || !kl.some((k) => k.key === "kewajiban")) errors.push("Klasifikasi harus memuat hak dan kewajiban.");
    return { ok: errors.length === 0, errors };
  }

  function validateKonten(obj) {
    if (!obj || obj.app !== APP_ID || obj.type !== "konten") return { ok: false, reason: "Berkas bukan paket konten JELAJAH." };
    const missions = Array.isArray(obj.missions) ? obj.missions : [];
    const investigations = Array.isArray(obj.investigations) ? obj.investigations : [];
    for (const m of missions) {
      const v = validateCustomMission(m);
      if (!v.ok) return { ok: false, reason: `Misi “${m && m.judul}”: ${v.errors[0]}` };
    }
    for (const i of investigations) {
      const v = validateCustomInvestigation(i);
      if (!v.ok) return { ok: false, reason: `Penyelidikan “${i && i.judul}”: ${v.errors[0]}` };
    }
    if (!missions.length && !investigations.length) return { ok: false, reason: "Paket konten kosong." };
    return { ok: true };
  }

  // ---------- Portofolio ----------
  function validatePortfolio(obj) {
    if (!obj || typeof obj !== "object") return { ok: false, reason: "Berkas bukan JSON objek." };
    if (obj.app !== APP_ID) return { ok: false, reason: "Berkas bukan portofolio JELAJAH." };
    if (obj.type !== "portfolio") return { ok: false, reason: "Jenis berkas bukan portofolio mahasiswa." };
    if (!obj.data || !obj.data.profile || !String(obj.data.profile.nim || "").trim()) {
      return { ok: false, reason: "Portofolio tidak memuat NIM mahasiswa." };
    }
    return { ok: true };
  }

  function validateFeedback(obj, nim) {
    if (!obj || obj.app !== APP_ID || obj.type !== "feedback") return { ok: false, reason: "Berkas bukan umpan balik dosen JELAJAH." };
    if (nim && String(obj.nim) !== String(nim)) return { ok: false, reason: "Umpan balik ini untuk NIM " + obj.nim + ", bukan NIM Anda." };
    return { ok: true };
  }

  function csvCell(value) {
    const s = String(value ?? "");
    return /[",;\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function toCSV(rows) {
    return rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  }

  function formatDate(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  return {
    APP_ID,
    SCHEMA_VERSION,
    esc,
    uid,
    wordCount,
    diffWords,
    summarizeDiff,
    scoreRubric,
    finalScore,
    letterGrade,
    scoreQuiz,
    scoreMatching,
    shuffle,
    pickQuiz,
    predicate,
    attitudeScore,
    stageAccess,
    countDone,
    validatePortfolio,
    validateFeedback,
    toCSV,
    formatDate,
    stableStringify,
    checksum,
    seal,
    checkSeal,
    itemAnalysis,
    stageDistribution,
    histogram,
    fitWithin,
    allocateMinutes,
    validateCustomMission,
    validateCustomInvestigation,
    validateKonten,
  };
});
