/* Router hash dan delegasi event. Dimuat paling akhir. */
(function () {
  "use strict";
  const App = window.App;
  const app = document.getElementById("app");
  const nav = document.getElementById("main-nav");
  const navToggle = document.querySelector(".nav-toggle");

  App.pages.notfound = () => `<div class="page-head"><h1>Halaman tidak ditemukan</h1><p><a href="#/beranda">Kembali ke beranda</a></p></div>`;

  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [page, ...rest] = raw.split("/").filter(Boolean);
    return { page: page || "beranda", params: rest.map((p) => decodeURIComponent(p)) };
  }

  /**
   * Render ulang halaman aktif. Elemen yang sedang fokus dikembalikan fokusnya
   * (berdasarkan id) agar pengguna keyboard tidak kehilangan posisi.
   */
  App.render = function (opts) {
    const o = opts || {};
    const r = parseRoute();
    const page = App.pages[r.page] && r.page !== "notfound" ? App.pages[r.page] : App.pages.notfound;
    const activeId = document.activeElement && document.activeElement.id;
    App.stopSpeaking();
    app.innerHTML = page(...r.params);
    document.body.classList.toggle("kelas-mode", r.page === "kelas" && r.params.length > 0);
    document.body.dataset.theme = r.page === "penyelidikan" || (r.page === "kelas" && r.params[0] === "inq") ? "inq" : "disc";
    nav.querySelectorAll("a[data-nav]").forEach((a) => {
      const on = a.dataset.nav === r.page;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    nav.querySelectorAll("[data-group]").forEach((b) => b.classList.toggle("active", b.dataset.group.split(" ").includes(r.page)));
    const titleEl = app.querySelector("h1");
    document.title = (titleEl ? titleEl.textContent.trim() + " · " : "") + "JELAJAH Pancasila";
    let target = null;
    if (o.focusSel) target = app.querySelector(o.focusSel);
    else if (!o.focus && activeId) target = document.getElementById(activeId);
    if (target) target.focus({ preventScroll: !o.focusSel });
    else if (o.focus) app.focus({ preventScroll: true });
  };

  function closeMenus(except) {
    nav.querySelectorAll("[data-action='toggle-menu']").forEach((b) => {
      if (b === except) return;
      b.setAttribute("aria-expanded", "false");
      const menu = document.getElementById(b.getAttribute("aria-controls"));
      if (menu) menu.hidden = true;
    });
  }
  function closeNav() {
    nav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    closeMenus();
  }

  window.addEventListener("hashchange", () => {
    closeNav();
    App.render({ focus: true });
    window.scrollTo(0, 0);
  });

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!e.target.closest(".nav-group")) closeMenus();
    if (!el) return;
    const name = el.dataset.action;
    if (name === "toggle-menu") {
      const open = el.getAttribute("aria-expanded") !== "true";
      closeMenus(el);
      el.setAttribute("aria-expanded", String(open));
      const menu = document.getElementById(el.getAttribute("aria-controls"));
      if (menu) menu.hidden = !open;
      return;
    }
    if (name === "toggle-nav") {
      const open = nav.classList.toggle("open");
      el.setAttribute("aria-expanded", String(open));
      return;
    }
    if (name === "speak") {
      const target = document.getElementById(el.dataset.target);
      if (target) App.speak(target.innerText, el);
      return;
    }
    const fn = App.actions[name];
    if (fn) fn(el, e);
  });

  document.addEventListener("submit", (e) => {
    const form = e.target.closest("form[data-handler]");
    if (!form) return;
    e.preventDefault();
    const fn = App.forms[form.dataset.handler];
    if (fn) fn(form, new FormData(form));
  });

  document.addEventListener("change", (e) => {
    const el = e.target.closest("[data-change]");
    if (!el) return;
    const fn = App.changes[el.dataset.change];
    if (fn) fn(el, e);
  });

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.matches || !el.matches("[data-draft]")) return;
    const form = el.closest("form[data-form]");
    if (form && el.name) App.setDraft(form.dataset.form, el.name, el.value);
    if (App.onDraftInput) App.onDraftInput(el);
  });

  document.addEventListener("keydown", (e) => {
    if (App.onKey && App.onKey(e)) return;
    const openMenu = nav.querySelector("[data-action='toggle-menu'][aria-expanded='true']");
    if (e.key === "Escape" && openMenu) {
      closeMenus();
      openMenu.focus();
      return;
    }
    if (e.key === "Escape" && nav.classList.contains("open")) {
      closeNav();
      navToggle.focus();
    }
  });

  // ---------- PWA: bekerja tanpa internet dan dapat dipasang ----------
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    App.installPrompt = e;
    const btn = document.getElementById("install-app");
    if (btn) btn.hidden = false;
  });
  App.actions["install-app"] = async () => {
    if (!App.installPrompt) return App.toast("Gunakan menu browser “Instal aplikasi” atau “Tambahkan ke layar utama”.");
    App.installPrompt.prompt();
    await App.installPrompt.userChoice;
    App.installPrompt = null;
    App.render();
  };

  App.applySettings();
  if (!location.hash) history.replaceState(null, "", "#/beranda");
  App.render();
})();
