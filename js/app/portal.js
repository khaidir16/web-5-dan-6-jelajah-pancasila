/* Portal: 10 model pembelajaran Pendidikan Pancasila, tautan website, dan rekomendasi model. */
(function () {
  "use strict";
  const App = window.App;
  const { D, esc } = App;

  /** Urutkan model menurut banyaknya tujuan terpilih yang cocok. */
  App.recommendModels = function (goals) {
    const set = new Set(goals);
    return D.MODELS.map((m) => ({ m, hit: m.tujuan.filter((t) => set.has(t)).length }))
      .filter((x) => x.hit > 0)
      .sort((a, b) => b.hit - a.hit || a.m.no - b.m.no);
  };

  function siteCell(key) {
    const s = D.SITES[key];
    if (!s) return "-";
    const links = [s.web ? `<a href="${esc(s.web)}" target="_blank" rel="noopener noreferrer">Buka website ↗</a>` : "", s.repo ? `<a href="${esc(s.repo)}" target="_blank" rel="noopener noreferrer">Repo ↗</a>` : ""].filter(Boolean).join(" · ");
    const chip = key === "jelajah" ? '<span class="chip ok">Website ini</span>' : `<span class="chip ${s.repo ? "info" : "warn"}">${esc(s.status)}</span>`;
    return `<strong>${esc(s.nama)}</strong> ${chip}${links ? `<br><span class="small">${links}</span>` : ""}`;
  }

  App.pages.portal = function () {
    const goals = App.ui.portalGoals || [];
    const rec = App.recommendModels(goals);
    const rows = D.MODELS.map(
      (m) => `<tr${m.situs === "jelajah" ? ' style="background:var(--primary-soft)"' : ""}><td>${m.no}</td><td><strong>${esc(m.nama)}</strong></td><td>${esc(m.cocok)}</td><td>${esc(m.contoh)}</td><td>${siteCell(m.situs)}</td></tr>`
    ).join("");
    const recHTML = goals.length
      ? rec.length
        ? `<ol>${rec.map((x) => `<li><strong>${esc(x.m.nama)}</strong> — ${esc(x.m.cocok)} <span class="chip">${x.hit} tujuan cocok</span><br><span class="small muted">Contoh materi: ${esc(x.m.contoh)} · Website: ${esc(D.SITES[x.m.situs].nama)}</span></li>`).join("")}</ol>`
        : `<p class="muted">Tidak ada model yang cocok.</p>`
      : `<p class="muted">Centang satu atau beberapa tujuan untuk melihat rekomendasi.</p>`;
    return `<div class="page-head"><h1>Portal 10 Model Pembelajaran</h1>
      <p>Rangkuman 10 model pembelajaran Pendidikan Pancasila SD beserta website laboratoriumnya. Setiap website memasangkan dua model yang saling melengkapi.</p></div>
      <div class="table-wrap"><table><caption class="sr-only">Daftar model pembelajaran</caption><thead><tr><th>No</th><th>Model</th><th>Cocok untuk</th><th>Contoh materi</th><th>Website</th></tr></thead><tbody>${rows}</tbody></table></div>
      <section class="card" style="margin-top:24px" aria-labelledby="rek-title"><h2 id="rek-title">Rekomendasi model</h2>
        <p class="small muted">Pilih tujuan pembelajaran yang ingin dicapai.</p>
        <fieldset><legend>Tujuan</legend><div class="grid grid-3">${D.MODEL_GOALS.map(
          (g) => `<label class="check"><input type="checkbox" data-change="portal-goal" value="${g.id}" id="goal-${g.id}" ${goals.includes(g.id) ? "checked" : ""}><span>${esc(g.label)}</span></label>`
        ).join("")}</div></fieldset>
        <div id="rek-hasil" aria-live="polite">${recHTML}</div></section>`;
  };

  App.changes["portal-goal"] = (el) => {
    const set = new Set(App.ui.portalGoals || []);
    if (el.checked) set.add(el.value);
    else set.delete(el.value);
    App.ui.portalGoals = Array.from(set);
    App.render({ focusSel: "#" + el.id });
  };
})();
