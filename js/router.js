async function loadPage(pageName) {
  const app = document.getElementById("app");
  const rawTarget = pageName || "beranda";
  const baseTarget = rawTarget.split("?")[0];

  if (baseTarget === "notulen") {
    await muatDetailNotulen(ambilFileNotulenAktif());
    document.querySelectorAll("[data-page]").forEach((link) => {
      link.classList.toggle("active", link.dataset.page === "program-kegiatan");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const filePath = baseTarget.startsWith("notulen-")
    ? `pages/notulen/${baseTarget}.html`
    : `pages/${baseTarget}.html`;

  try {
    const response = await fetch(filePath);
    if (!response.ok) throw new Error("Halaman tidak ditemukan");

    const html = await response.text();
    app.innerHTML = html;

    if (typeof renderAgendaJikaAda === "function") {
      await renderAgendaJikaAda();
    }
    if (baseTarget === "baca-artikel" && typeof muatDetailArtikel === "function") {
      await muatDetailArtikel();
    }
    if (baseTarget === "iuran") {
      const { initIuranPage } = await import("./iuran.js");
      await initIuranPage();
    }

    document.querySelectorAll("[data-page]").forEach((link) => {
      link.classList.toggle("active", link.dataset.page === baseTarget);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    app.innerHTML = `<div class="page-header"><h2>Halaman belum tersedia</h2><p>File <code>${filePath}</code> tidak ditemukan.</p></div>`;
  }
}

document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-page]");
  if (link) {
    e.preventDefault();
    if (link.dataset.artikel) {
      sessionStorage.setItem("artikelAktif", link.dataset.artikel);
    }
    if (link.dataset.notulen) {
      sessionStorage.setItem("notulenAktif", link.dataset.notulen);
    }

    const pageName = link.dataset.page;
    const hashUrl = link.getAttribute("href") || `#${pageName}`;
    history.pushState(null, "", hashUrl);
    loadPage(hashUrl.replace("#", ""));
  }
});

window.addEventListener("popstate", () => {
  const page = window.location.hash.replace("#", "") || "beranda";
  loadPage(page);
});

document.addEventListener("DOMContentLoaded", () => {
  const initialPage = window.location.hash.replace("#", "") || "beranda";
  loadPage(initialPage);
});

document.addEventListener("click", (e) => {
  const toggleBtn = e.target.closest(".menu-toggle");
  const navbar = e.target.closest(".navbar");
  const navLinks = document.querySelector(".nav-links");
  const activeToggle = document.querySelector(".menu-toggle");

  if (!navLinks || !activeToggle) return;

  if (toggleBtn) {
    const isOpen = navLinks.classList.toggle("is-open");
    activeToggle.classList.toggle("is-open", isOpen);
    activeToggle.setAttribute("aria-expanded", String(isOpen));
    return;
  }

  if (e.target.closest(".nav-links a") || !navbar) {
    navLinks.classList.remove("is-open");
    activeToggle.classList.remove("is-open");
    activeToggle.setAttribute("aria-expanded", "false");
  }
});