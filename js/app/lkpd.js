/* Generator LKPD Discovery dan Inquiry: pratinjau, cetak (window.print), dan unduh .doc. */
(function () {
  "use strict";
  const App = window.App;
  const { D, esc } = App;

  const LKPD_CSS = `body{font-family:"Times New Roman",serif;font-size:12pt;color:#000;line-height:1.5}
h1{text-align:center;font-size:16pt;margin:0 0 4px}h2{font-size:13pt;margin:16px 0 6px;border-bottom:1px solid #000}
.sub{text-align:center;margin-bottom:12px}table{border-collapse:collapse;width:100%;margin-bottom:8px}
th,td{border:1px solid #000;padding:6px 8px;vertical-align:top}.ident{width:auto}.ident td{border:none;padding:2px 6px}
.answer{border:1px solid #000;min-height:60px;padding:6px 8px;white-space:pre-wrap}.box{border:1px solid #000;padding:8px 10px;margin-bottom:8px}
.lines{border-bottom:1px dotted #000;height:26px}`;

  const ans = (filled, text, rows) => {
    if (filled && text) return `<div class="answer">${esc(text)}</div>`;
    return `<div>${'<div class="lines"></div>'.repeat(rows || 3)}</div>`;
  };
  const box = (b) => (b ? "☑" : "☐");
  const emptyRows = (n, cols) => `<tr>${"<td>&nbsp;</td>".repeat(cols)}</tr>`.repeat(n);

  function identity(filled, model) {
    const p = App.state.profile;
    const v = (x) => (filled && x ? esc(x) : "....................................................");
    return `<table class="ident"><tr><td>Nama kelompok</td><td>: ${v("")}</td></tr>
      <tr><td>Anggota</td><td>: ${filled && p.nama ? esc(p.nama) : v("")}</td></tr>
      <tr><td>Kelas</td><td>: ${v("")}</td></tr><tr><td>Hari/tanggal</td><td>: ${v("")}</td></tr>
      <tr><td>Model</td><td>: ${esc(model)}</td></tr></table>`;
  }

  function lkpdDisc(m, filled) {
    const st = (filled && App.state.disc[m.id]) || {};
    const s1 = st.s1 || {};
    const s2 = st.s2 || {};
    const s3 = st.s3 || {};
    const s4 = st.s4 || {};
    const s5 = st.s5 || {};
    const s6 = st.s6 || {};
    const optLabel = (v) => (m.matching.options.find((o) => o.value === String(v)) || { label: "" }).label;
    const cek = new Set(s6.konsep || []);
    return `<div class="lkpd">
      <h1>LEMBAR KERJA PESERTA DIDIK (LKPD)</h1>
      <p class="sub">Pendidikan Pancasila · ${esc(m.fase)}<br><strong>${esc(m.judul)}</strong></p>
      ${identity(filled, "Discovery Learning")}
      <h2>Tujuan Pembelajaran</h2>
      <p>Melalui kegiatan penemuan, peserta didik dapat:</p>
      <ol><li>mengamati stimulus dan mengajukan pertanyaan;</li><li>membuat dugaan sementara;</li><li>mengumpulkan dan mengolah data dari kartu petunjuk;</li>
      <li>membuktikan dugaan berdasarkan data; dan</li><li>menyimpulkan konsep ${esc(m.tema.toLowerCase())} dengan kalimat sendiri.</li></ol>
      <h2>Petunjuk</h2>
      <ol><li>Amati gambar/cerita bersama kelompokmu.</li><li>Kerjakan setiap langkah secara berurutan.</li><li>Jangan melihat kunci jawaban; temukan sendiri!</li><li>Tanyakan kepada guru jika ada yang kurang jelas.</li></ol>
      <h2>Stimulus</h2>
      <div class="box">${m.narasi.map((p) => `<p>${esc(p)}</p>`).join("")}${m.id === "rahasia-garuda" ? "<p><em>Amati lambang Garuda Pancasila yang terpasang di kelasmu.</em></p>" : ""}</div>
      <h2>Langkah 1 — Ayo Mengamati</h2>
      <p>Apa saja yang kamu amati?</p>${ans(filled, s1.pengamatan)}
      <h2>Langkah 2 — Ayo Bertanya dan Menduga</h2>
      <p>a. Pertanyaanku:</p>${ans(filled, s2.pertanyaan && s2.pertanyaan.map((q, i) => i + 1 + ". " + q).join("\n"), 2)}
      <p>b. Dugaanku (jawaban sementara):</p>${ans(filled, s2.dugaan, 2)}
      <h2>Langkah 3 — Ayo Mengumpulkan Data</h2>
      <p>Bacalah kartu petunjuk berikut.</p>
      <table><thead><tr><th style="width:26%">Petunjuk</th><th>Isi</th></tr></thead><tbody>
      ${m.clues.map((c) => `<tr><td>${esc(c.ikon)} ${esc(c.judul)}</td><td>${esc(c.isi)}</td></tr>`).join("")}</tbody></table>
      <p>Catatan pentingku:</p>${ans(filled, s3.catatan, 2)}
      <h2>Langkah 4 — Ayo Mengolah Data</h2>
      <p>${esc(m.matching.instruksi)}</p>
      <table><thead><tr><th style="width:6%">No</th><th style="width:44%">Bagian</th><th>Jawabanku</th></tr></thead><tbody>
      ${m.matching.items.map((it, i) => `<tr><td>${i + 1}</td><td>${esc(it.teks)}</td><td>${filled && s4.answers ? esc(optLabel(s4.answers[it.id])) : "&nbsp;"}</td></tr>`).join("")}</tbody></table>
      <p>Pilihan jawaban: ${m.matching.options.map((o) => esc(o.label)).join("; ")}.</p>
      <p>Pola yang kutemukan:</p>${ans(filled, s4.pola, 2)}
      <h2>Langkah 5 — Ayo Membuktikan</h2>
      <p>Dugaanku: ${box(filled && s5.verdict === "terbukti")} terbukti &nbsp; ${box(filled && s5.verdict === "sebagian")} terbukti sebagian &nbsp; ${box(filled && s5.verdict === "tidak")} tidak terbukti</p>
      <p>Perbaikan dugaanku:</p>${ans(filled, s5.revisi, 2)}
      <p>Buktinya:</p>${ans(filled, s5.bukti, 2)}
      <h2>Langkah 6 — Ayo Menyimpulkan</h2>
      <p>Kesimpulanku:</p>${ans(filled, s6.kesimpulan, 3)}
      <ul style="list-style:none;padding-left:0">${m.konsep.map((c, i) => `<li>${box(filled && cek.has(i))} ${esc(c)}</li>`).join("")}</ul>
      <table style="margin-top:20px"><tr><td style="width:50%">Nilai: </td><td>Paraf guru:</td></tr></table>
    </div>`;
  }

  function lkpdInq(inv, filled) {
    const st = (filled && App.state.inq[inv.id]) || {};
    const s1 = st.s1 || {};
    const s2 = st.s2 || {};
    const s3 = st.s3 || {};
    const s5 = st.s5 || {};
    const s6 = st.s6 || {};
    const data = filled && st.data ? st.data : [];
    const kl = s5.answers || {};
    return `<div class="lkpd">
      <h1>LEMBAR KERJA PESERTA DIDIK (LKPD)</h1>
      <p class="sub">Pendidikan Pancasila · ${esc(inv.fase)} · Lingkungan ${esc(inv.lingkungan)}<br><strong>${esc(inv.judul)}</strong></p>
      ${identity(filled, "Inquiry Learning")}
      <h2>Tujuan Pembelajaran</h2>
      <ol><li>Peserta didik dapat merumuskan masalah dan hipotesis tentang hak dan kewajiban di lingkungan ${esc(inv.lingkungan.toLowerCase())}.</li>
      <li>Peserta didik dapat mengumpulkan data melalui wawancara, observasi, atau dokumen.</li>
      <li>Peserta didik dapat membedakan hak dan kewajiban serta menyimpulkan pentingnya keseimbangan keduanya.</li></ol>
      <h2>Fenomena</h2>
      <div class="box">${inv.fenomena.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      <h2>Tahap 1 — Orientasi</h2>
      <p>Apa yang sudah kamu ketahui tentang hak dan kewajiban dalam cerita ini?</p>${ans(filled, s1.awal, 2)}
      <h2>Tahap 2 — Merumuskan Masalah</h2>
      <p>Tuliskan pertanyaan yang akan kalian selidiki:</p>${ans(filled, s2.rumusan, 2)}
      <h2>Tahap 3 — Merumuskan Hipotesis</h2>
      <p>Jawaban sementara kami:</p>${ans(filled, s3.hipotesis, 2)}
      <h2>Tahap 4 — Mengumpulkan Data</h2>
      <table><thead><tr><th style="width:6%">No</th><th style="width:22%">Sumber</th><th>Temuan</th><th style="width:18%">Hak/Kewajiban</th></tr></thead><tbody>
      ${data.length ? data.map((d, i) => `<tr><td>${i + 1}</td><td>${esc(d.sumber)}${d.ket ? " — " + esc(d.ket) : ""}</td><td>${esc(d.temuan)}${d.foto ? " (foto terlampir di portofolio)" : ""}</td><td>${esc(d.jenis)}</td></tr>`).join("") : emptyRows(5, 4)}</tbody></table>
      <h2>Tahap 5 — Menguji Hipotesis</h2>
      <p>Beri tanda centang: termasuk hak atau kewajiban?</p>
      <table><thead><tr><th>Pernyataan</th><th style="width:14%">Hak</th><th style="width:14%">Kewajiban</th></tr></thead><tbody>
      ${inv.klasifikasi.map((k) => `<tr><td>${esc(k.teks)}</td><td style="text-align:center">${box(filled && kl[k.id] === "hak")}</td><td style="text-align:center">${box(filled && kl[k.id] === "kewajiban")}</td></tr>`).join("")}</tbody></table>
      <p>Hipotesis kami: ${box(filled && s5.verdict === "diterima")} diterima &nbsp; ${box(filled && s5.verdict === "sebagian")} diterima sebagian &nbsp; ${box(filled && s5.verdict === "ditolak")} ditolak</p>
      <p>Buktinya:</p>${ans(filled, s5.bukti, 2)}
      <h2>Tahap 6 — Merumuskan Kesimpulan</h2>
      <p>a. Kesimpulan kami:</p>${ans(filled, s6.kesimpulan, 3)}
      <p>b. Kewajiban yang akan aku laksanakan:</p>${ans(filled, s6.aksi, 2)}
      <table style="margin-top:20px"><tr><td style="width:50%">Nilai: </td><td>Paraf guru:</td></tr></table>
    </div>`;
  }

  App.lkpdFor = (type, item, filled) => (type === "inq" ? lkpdInq(item, filled) : lkpdDisc(item, filled));
  App.downloadDoc = function (name, html) {
    const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${esc(name)}</title><style>@page{size:21cm 29.7cm;margin:2cm}${LKPD_CSS}</style></head><body>${html}</body></html>`;
    App.download(name + ".doc", "\ufeff" + doc, "application/msword");
  };

  function current() {
    const l = App.ui.lkpd;
    if (l.type === "inq") {
      const inv = App.findInv(l.invId) || D.INVESTIGATIONS[0];
      return { html: lkpdInq(inv, l.filled), name: "LKPD-Inquiry-" + inv.id };
    }
    const m = App.findMission(l.missionId) || D.MISSIONS[0];
    return { html: lkpdDisc(m, l.filled), name: "LKPD-Discovery-" + m.id };
  }
  App.lkpdHTML = () => current().html;

  App.pages.lkpd = function () {
    const l = App.ui.lkpd;
    const sel =
      l.type === "inq"
        ? `<div class="field"><label for="lk-item">Penyelidikan</label><select id="lk-item" data-change="lkpd" data-key="invId">${App.investigations().map((x) => `<option value="${x.id}" ${x.id === l.invId ? "selected" : ""}>${esc(x.judul)}</option>`).join("")}</select></div>`
        : `<div class="field"><label for="lk-item">Misi</label><select id="lk-item" data-change="lkpd" data-key="missionId">${App.missions().map((x) => `<option value="${x.id}" ${x.id === l.missionId ? "selected" : ""}>${esc(x.judul)}</option>`).join("")}</select></div>`;
    return `<div class="page-head"><h1>LKPD</h1><p>Lembar Kerja Peserta Didik siap cetak untuk siswa SD. Pilih versi kosong (untuk dibagikan) atau terisi jawaban Anda (contoh/portofolio).</p></div>
      <div class="card"><div class="grid grid-3">
        <div class="field"><label for="lk-type">Jenis LKPD</label><select id="lk-type" data-change="lkpd" data-key="type">
          <option value="disc" ${l.type === "disc" ? "selected" : ""}>Discovery — Misi penemuan</option><option value="inq" ${l.type === "inq" ? "selected" : ""}>Inquiry — Penyelidikan</option></select></div>
        ${sel}
        <div class="field"><span style="font-weight:600">Isi</span><label class="check"><input type="checkbox" data-change="lkpd" data-key="filled" ${l.filled ? "checked" : ""}><span>Isi dengan jawaban saya</span></label></div>
      </div>
      <div class="row"><button type="button" class="btn" data-action="lkpd-print">🖨️ Cetak / simpan PDF</button><button type="button" class="btn btn-secondary" data-action="lkpd-doc">⬇️ Unduh .doc (Word)</button></div></div>
      <h2 style="margin-top:20px">Pratinjau</h2><div class="lkpd-preview" id="lkpd-preview">${App.lkpdHTML()}</div>`;
  };

  App.changes.lkpd = (el) => {
    App.ui.lkpd[el.dataset.key] = el.type === "checkbox" ? el.checked : el.value;
    App.render({ focusSel: "#" + el.id });
  };

  App.printHTML = function (html) {
    const area = document.getElementById("print-area");
    area.innerHTML = html;
    const cleanup = () => {
      area.innerHTML = "";
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
  };
  App.actions["lkpd-print"] = () => App.printHTML(App.lkpdHTML());
  App.actions["lkpd-doc"] = () => {
    const c = current();
    App.downloadDoc(c.name + (App.ui.lkpd.filled ? "-terisi" : ""), c.html);
    App.toast("LKPD diunduh.");
  };
})();
