/* Editor konten: misi Discovery dan penyelidikan Inquiry buatan pengguna. */
(function () {
  "use strict";
  const App = window.App;
  const { C, D, esc } = App;
  const FK = { m: "konten:misi", i: "konten:penyelidikan" };

  const k = () => App.state.konten;
  const split = (line, n) => {
    const parts = line.split("|").map((x) => x.trim());
    if (parts.length > n) parts[n - 1] = parts.slice(n - 1).join(" | ");
    return parts.slice(0, n);
  };
  const newId = (judul) => "k-" + App.slug(judul).slice(0, 24) + "-" + Math.random().toString(36).slice(2, 6);

  // ---------- Parsing isian form menjadi objek konten ----------
  function parseMission(fd, id) {
    const L = (n) => App.lines(fd.get(n));
    const tipe = App.str(fd, "tipe") === "kustom" ? "kustom" : "sila";
    const options =
      tipe === "sila"
        ? D.SILA.map((s) => ({ value: String(s.n), label: `Sila ${s.n} — ${s.nama}` }))
        : L("pilihan").map((label, i) => ({ value: "o" + (i + 1), label }));
    const resolve = (ans) => {
      const a = String(ans || "").trim();
      if (tipe === "sila") return /^[1-5]$/.test(a) ? a : "";
      const byIdx = /^\d+$/.test(a) && options[Number(a) - 1];
      if (byIdx) return byIdx.value;
      const byLabel = options.find((o) => o.label.toLowerCase() === a.toLowerCase());
      return byLabel ? byLabel.value : "";
    };
    return {
      id,
      custom: true,
      judul: App.str(fd, "judul"),
      fase: App.str(fd, "fase"),
      tema: App.str(fd, "tema"),
      ikon: App.str(fd, "ikon"),
      visual: "ikon",
      ringkas: App.str(fd, "ringkas"),
      narasi: L("narasi"),
      pemantik: L("pemantik"),
      clues: L("clues").map((line, i) => {
        const [judul, isi] = split(line, 2);
        return { id: "c" + (i + 1), ikon: "❔", judul, isi: isi || "" };
      }),
      matching: {
        tipe,
        instruksi: App.str(fd, "instruksi"),
        options,
        items: L("butir").map((line, i) => {
          const [teks, ans] = split(line, 2);
          return { id: "m" + (i + 1), teks, key: resolve(ans) };
        }),
      },
      konsep: L("konsep"),
      kesimpulanModel: App.str(fd, "kesimpulanModel"),
      inquiry: App.str(fd, "inquiry") || null,
    };
  }

  function parseInv(fd, id) {
    const L = (n) => App.lines(fd.get(n));
    return {
      id,
      custom: true,
      judul: App.str(fd, "judul"),
      lingkungan: App.str(fd, "lingkungan"),
      fase: App.str(fd, "fase"),
      sila: fd.getAll("sila").map(Number),
      ringkas: App.str(fd, "ringkas"),
      fenomena: L("fenomena"),
      pemantik: L("pemantik"),
      rumusanOpsi: L("rumusan").map((line, i) => {
        const [teks, kat, fb] = split(line, 3);
        return { id: String.fromCharCode(97 + i), teks, kategori: String(kat || "").toLowerCase(), umpanBalik: fb || "" };
      }),
      sumber: L("sumber").map((line, i) => {
        const [jenis, judul, isi] = split(line, 3);
        return { id: "d" + (i + 1), jenis, judul, isi: isi || "" };
      }),
      klasifikasi: L("klasifikasi").map((line, i) => {
        const [teks, key] = split(line, 2);
        return { id: "k" + (i + 1), teks, key: String(key || "").toLowerCase() };
      }),
      kesimpulanModel: App.str(fd, "kesimpulanModel"),
      aksi: App.str(fd, "aksi"),
    };
  }

  // ---------- Serialisasi kembali ke isian (untuk menyunting) ----------
  function missionFields(m) {
    if (!m) return {};
    const custom = m.matching.tipe === "kustom";
    return {
      judul: m.judul, fase: m.fase, tema: m.tema, ikon: m.ikon, ringkas: m.ringkas,
      narasi: m.narasi.join("\n"), pemantik: m.pemantik.join("\n"),
      clues: m.clues.map((c) => `${c.judul} | ${c.isi}`).join("\n"),
      tipe: custom ? "kustom" : "sila",
      pilihan: custom ? m.matching.options.map((o) => o.label).join("\n") : "",
      instruksi: m.matching.instruksi,
      butir: m.matching.items.map((it) => `${it.teks} | ${custom ? m.matching.options.findIndex((o) => o.value === it.key) + 1 : it.key}`).join("\n"),
      konsep: m.konsep.join("\n"), kesimpulanModel: m.kesimpulanModel, inquiry: m.inquiry || "",
    };
  }
  function invFields(i) {
    if (!i) return {};
    return {
      judul: i.judul, lingkungan: i.lingkungan, fase: i.fase, ringkas: i.ringkas, sila: i.sila,
      fenomena: i.fenomena.join("\n"), pemantik: i.pemantik.join("\n"),
      rumusan: i.rumusanOpsi.map((o) => `${o.teks} | ${o.kategori} | ${o.umpanBalik}`).join("\n"),
      sumber: i.sumber.map((d) => `${d.jenis} | ${d.judul} | ${d.isi}`).join("\n"),
      klasifikasi: i.klasifikasi.map((x) => `${x.teks} | ${x.key}`).join("\n"),
      kesimpulanModel: i.kesimpulanModel, aksi: i.aksi,
    };
  }

  // ---------- Halaman ----------
  const TABS = { daftar: "Daftar konten", misi: "Misi Discovery", penyelidikan: "Penyelidikan Inquiry" };

  App.pages.konten = function () {
    const tab = TABS[App.ui.kontenTab] ? App.ui.kontenTab : "daftar";
    const body = tab === "misi" ? missionForm() : tab === "penyelidikan" ? invForm() : listView();
    return `<div class="page-head"><h1>Editor Konten</h1>
      <p>Buat misi penemuan dan penyelidikan sendiri, misalnya tentang budaya atau aturan di daerah setempat. Konten tersimpan di perangkat ini, ikut terekspor di portofolio, dan dapat dibagikan sebagai berkas paket konten.</p></div>
      <div class="tabs" role="tablist" aria-label="Editor konten">${Object.entries(TABS)
        .map(([key, l]) => `<button type="button" role="tab" id="ktab-${key}" aria-selected="${key === tab}" aria-controls="konten-panel" data-action="konten-tab" data-tab="${key}">${l}</button>`)
        .join("")}</div><section id="konten-panel" role="tabpanel" aria-labelledby="ktab-${tab}">${body}</section>`;
  };
  App.actions["konten-tab"] = (el) => {
    App.ui.kontenTab = el.dataset.tab;
    App.ui.kontenEdit = null;
    App.ui.kontenErrors = null;
    App.ui.kontenDraft = null;
    App.render({ focusSel: "#ktab-" + el.dataset.tab });
  };

  function errorsBox() {
    const e = App.ui.kontenErrors;
    return e && e.length ? `<div class="alert alert-err" role="alert" id="konten-errors" tabindex="-1"><p><strong>Konten belum valid:</strong></p><ul>${e.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
  }

  function listView() {
    const row = (kind, x) => {
      const prog = C.countDone(App.stagesDone(App.state[kind === "m" ? "disc" : "inq"][x.id]), 6);
      const href = kind === "m" ? `#/penemuan/${encodeURIComponent(x.id)}` : `#/penyelidikan/${encodeURIComponent(x.id)}`;
      return `<tr><td><a href="${href}">${esc(x.judul)}</a></td><td>${kind === "m" ? "Discovery" : "Inquiry"}</td><td>${prog}/6</td>
        <td><div class="row"><button type="button" class="btn btn-sm btn-secondary" data-action="konten-edit" data-kind="${kind}" data-id="${esc(x.id)}">Sunting</button>
        <button type="button" class="btn btn-sm btn-danger" data-action="konten-del" data-kind="${kind}" data-id="${esc(x.id)}" aria-label="Hapus ${esc(x.judul)}">✕</button></div></td></tr>`;
    };
    const rows = k().missions.map((x) => row("m", x)).concat(k().investigations.map((x) => row("i", x))).join("");
    return `<div class="card"><div class="row">
        <button type="button" class="btn" data-action="konten-export" ${rows ? "" : "disabled"}>⬇️ Ekspor paket konten</button>
        <label class="btn btn-secondary">⬆️ Impor paket konten<input type="file" accept=".json,application/json" data-change="konten-import" class="sr-only"></label></div>
        <p class="small muted" style="margin-top:8px">Paket konten berguna untuk dosen yang ingin membagikan kegiatan baru ke seluruh kelas.</p></div>
      <h2 style="margin-top:20px">Konten buatan sendiri</h2>
      ${rows ? `<div class="table-wrap"><table><thead><tr><th>Judul</th><th>Jenis</th><th>Progres saya</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="muted">Belum ada konten. Buka tab “Misi Discovery” atau “Penyelidikan Inquiry” untuk membuat.</p>'}`;
  }

  function missionForm() {
    const editing = App.ui.kontenEdit && App.ui.kontenEdit.kind === "m" ? k().missions.find((x) => x.id === App.ui.kontenEdit.id) : null;
    const f = missionFields(editing);
    const key = FK.m;
    const dv = submitted("m");
    const v = (n, fb) => (dv && dv[n] !== undefined ? dv[n] : App.val(key, n, editing ? f[n] : undefined, fb));
    const tipe = v("tipe", "sila");
    return `${errorsBox()}<form class="card" data-handler="konten-misi" data-form="${key}" ${editing ? `data-id="${esc(editing.id)}"` : ""}>
      <h2>${editing ? "Sunting misi: " + esc(editing.judul) : "Misi Discovery baru"}</h2>
      <div class="grid grid-2">${App.input("judul", "Judul misi", v("judul"), { required: true })}${App.input("tema", "Tema/konsep", v("tema"), { required: true, placeholder: "mis. Rumah adat daerahku" })}
      ${App.input("fase", "Fase/kelas", v("fase", "Fase B (Kelas 3–4)"), { required: true })}${App.input("ikon", "Ikon stimulus (emoji, opsional)", v("ikon"), { placeholder: "mis. 🏠" })}</div>
      ${App.input("ringkas", "Ringkasan satu kalimat", v("ringkas"), { required: true })}
      ${App.textarea("narasi", "Narasi stimulus (satu paragraf per baris)", v("narasi"), { required: true, rows: 3 })}
      ${App.textarea("pemantik", "Pertanyaan pemantik (satu per baris)", v("pemantik"), { required: true, rows: 2 })}
      ${App.textarea("clues", "Kartu petunjuk: Judul | Isi (satu per baris, minimal 2)", v("clues"), { required: true, rows: 4, placeholder: "Rumah Gadang | Rumah adat Sumatera Barat dengan atap bergonjong." })}
      <fieldset><legend>Jenis pilihan pencocokan</legend>
        <label class="check"><input type="radio" name="tipe" value="sila" data-draft ${tipe === "sila" ? "checked" : ""}><span>Sila Pancasila (jawaban 1–5)</span></label>
        <label class="check"><input type="radio" name="tipe" value="kustom" data-draft ${tipe === "kustom" ? "checked" : ""}><span>Pilihan sendiri (isi daftar di bawah)</span></label></fieldset>
      ${App.textarea("pilihan", "Daftar pilihan sendiri (satu per baris; abaikan jika memakai sila)", v("pilihan"), { rows: 3, placeholder: "Sumatera Barat\nJawa Tengah\nPapua" })}
      ${App.input("instruksi", "Instruksi pencocokan", v("instruksi", "Cocokkan setiap butir dengan pasangannya."), { required: true })}
      ${App.textarea("butir", "Butir pencocokan: Teks | jawaban (nomor sila, nomor urut pilihan, atau teks pilihan)", v("butir"), { required: true, rows: 4, placeholder: "Rumah Gadang | 1\nJoglo | Jawa Tengah" })}
      ${App.textarea("konsep", "Konsep kunci untuk generalisasi (satu per baris)", v("konsep"), { required: true, rows: 2 })}
      ${App.textarea("kesimpulanModel", "Contoh kesimpulan", v("kesimpulanModel"), { required: true, rows: 3 })}
      <div class="field"><label for="km-inq">Tautkan ke penyelidikan (opsional)</label><select id="km-inq" name="inquiry"><option value="">— tidak ada —</option>${App.investigations()
        .map((i) => `<option value="${esc(i.id)}" ${v("inquiry") === i.id ? "selected" : ""}>${esc(i.judul)}</option>`)
        .join("")}</select></div>
      <div class="row"><button class="btn" type="submit">${editing ? "Simpan perubahan" : "Simpan misi"}</button>${editing ? '<button type="button" class="btn btn-ghost" data-action="konten-tab" data-tab="daftar">Batal</button>' : ""}</div></form>`;
  }

  function invForm() {
    const editing = App.ui.kontenEdit && App.ui.kontenEdit.kind === "i" ? k().investigations.find((x) => x.id === App.ui.kontenEdit.id) : null;
    const f = invFields(editing);
    const key = FK.i;
    const dv = submitted("i");
    const v = (n, fb) => (dv && dv[n] !== undefined ? dv[n] : App.val(key, n, editing ? f[n] : undefined, fb));
    return `${errorsBox()}<form class="card" data-handler="konten-inq" data-form="${key}" ${editing ? `data-id="${esc(editing.id)}"` : ""}>
      <h2>${editing ? "Sunting penyelidikan: " + esc(editing.judul) : "Penyelidikan Inquiry baru"}</h2>
      <div class="grid grid-2">${App.input("judul", "Judul penyelidikan", v("judul"), { required: true })}${App.input("lingkungan", "Lingkungan", v("lingkungan", "Sekolah"), { required: true, placeholder: "Rumah / Sekolah / Masyarakat" })}
      ${App.input("fase", "Fase/kelas", v("fase", "Fase B (Kelas 3–4)"), { required: true })}${App.input("ringkas", "Ringkasan satu kalimat", v("ringkas"), { required: true })}</div>
      ${App.silaChecks("sila", dv ? dv.sila : editing ? f.sila : [], "Sila yang terkait")}
      ${App.textarea("fenomena", "Fenomena (satu paragraf per baris)", v("fenomena"), { required: true, rows: 3 })}
      ${App.textarea("pemantik", "Pertanyaan pemantik (satu per baris)", v("pemantik"), { required: true, rows: 2 })}
      ${App.textarea("rumusan", "Pilihan rumusan masalah: Teks | baik/kurang/tidak | umpan balik (tepat satu “baik”)", v("rumusan"), { required: true, rows: 3, placeholder: "Bagaimana hak dan kewajiban siswa saat antre di kantin? | baik | Terbuka dan dapat diselidiki." })}
      ${App.textarea("sumber", "Sumber data: Jenis | Judul | Isi (satu per baris)", v("sumber"), { required: true, rows: 3, placeholder: "Wawancara | Wawancara penjaga kantin | “Banyak siswa menyerobot saat istirahat.”" })}
      ${App.textarea("klasifikasi", "Pernyataan klasifikasi: Teks | hak/kewajiban (minimal 4)", v("klasifikasi"), { required: true, rows: 4, placeholder: "Membeli makanan di kantin | hak\nMengantre dengan tertib | kewajiban" })}
      ${App.textarea("kesimpulanModel", "Contoh kesimpulan", v("kesimpulanModel"), { required: true, rows: 3 })}
      ${App.input("aksi", "Contoh rencana aksi", v("aksi"), { required: true })}
      <div class="row"><button class="btn" type="submit">${editing ? "Simpan perubahan" : "Simpan penyelidikan"}</button>${editing ? '<button type="button" class="btn btn-ghost" data-action="konten-tab" data-tab="daftar">Batal</button>' : ""}</div></form>`;
  }

  /** Isian terakhir yang gagal divalidasi, agar tidak hilang saat form dirender ulang. */
  function submitted(kind) {
    const d = App.ui.kontenDraft;
    return d && d.kind === kind ? d.values : null;
  }

  function saveItem(form, fd, kind, item, validate) {
    const v = validate(item);
    if (!v.ok) {
      const values = {};
      for (const [name, val] of fd.entries()) if (name !== "sila") values[name] = String(val);
      values.sila = fd.getAll("sila").map(Number);
      App.ui.kontenDraft = { kind, values };
      App.ui.kontenErrors = v.errors;
      App.toast("Periksa kembali isian konten.", true);
      App.render({ focusSel: "#konten-errors" });
      return;
    }
    const listKey = kind === "m" ? "missions" : "investigations";
    const list = k()[listKey];
    const idx = list.findIndex((x) => x.id === item.id);
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    App.clearDraft(form.dataset.form);
    App.ui.kontenErrors = null;
    App.ui.kontenDraft = null;
    App.ui.kontenEdit = null;
    App.ui.kontenTab = "daftar";
    App.save();
    App.toast(idx >= 0 ? "Konten diperbarui." : "Konten tersimpan.");
    App.render({ focusSel: "#ktab-daftar" });
  }

  App.forms["konten-misi"] = (form, fd) => saveItem(form, fd, "m", parseMission(fd, form.dataset.id || newId(App.str(fd, "judul"))), C.validateCustomMission);
  App.forms["konten-inq"] = (form, fd) => saveItem(form, fd, "i", parseInv(fd, form.dataset.id || newId(App.str(fd, "judul"))), C.validateCustomInvestigation);

  App.actions["konten-edit"] = (el) => {
    App.ui.kontenEdit = { kind: el.dataset.kind, id: el.dataset.id };
    App.ui.kontenTab = el.dataset.kind === "m" ? "misi" : "penyelidikan";
    App.ui.kontenDraft = null;
    App.ui.kontenErrors = null;
    App.clearDraft(FK[el.dataset.kind]);
    App.render({ focus: true });
  };
  App.actions["konten-del"] = (el) => {
    const listKey = el.dataset.kind === "m" ? "missions" : "investigations";
    const item = k()[listKey].find((x) => x.id === el.dataset.id);
    if (!item || !window.confirm(`Hapus “${item.judul}”? Progres pada kegiatan ini tidak lagi ditampilkan.`)) return;
    k()[listKey] = k()[listKey].filter((x) => x.id !== item.id);
    App.save();
    App.toast("Konten dihapus.");
    App.render();
  };
  App.actions["konten-export"] = () => {
    const out = C.seal({ app: C.APP_ID, type: "konten", version: C.SCHEMA_VERSION, exportedAt: App.now(), missions: k().missions, investigations: k().investigations });
    App.download(`paket-konten-jelajah-${App.today()}.json`, JSON.stringify(out, null, 2), "application/json");
    App.toast("Paket konten diekspor.");
  };
  App.changes["konten-import"] = async (el) => {
    const file = el.files && el.files[0];
    el.value = "";
    if (!file) return;
    let obj;
    try {
      obj = JSON.parse(await App.readFile(file));
    } catch {
      return App.toast("Berkas tidak dapat dibaca sebagai JSON.", true);
    }
    const v = C.validateKonten(obj);
    if (!v.ok) return App.toast(v.reason, true);
    let added = 0;
    for (const [src, key] of [[obj.missions || [], "missions"], [obj.investigations || [], "investigations"]]) {
      for (const raw of src) {
        const item = Object.assign({}, raw, { cek: undefined });
        const list = k()[key];
        const idx = list.findIndex((x) => x.id === item.id);
        if (idx >= 0) list[idx] = item;
        else list.push(item);
        added += 1;
      }
    }
    App.save();
    App.toast(`${added} konten diimpor.`);
    App.render();
  };
})();
