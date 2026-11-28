document.addEventListener("DOMContentLoaded", () => {
  // Deteksi nama file halaman yang sedang dibuka
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  const menuItems = [
    { href: "index.html", label: "Beranda" },
    { href: "profil.html", label: "Profil" },
    { href: "program-kegiatan.html", label: "Program Kegiatan" },
    { href: "dokumentasi.html", label: "Dokumentasi" },
    { href: "kontak-aspirasi.html", label: "Kontak &amp; Aspirasi" }
  ];

  // Susun daftar menu + otomatis beri class="active" pada halaman aktif
  const navLinksHTML = menuItems
    .map(item => {
      const isActive = currentPage === item.href ? 'class="active"' : "";
      return `<li><a href="${item.href}" ${isActive}>${item.label}</a></li>`;
    })
    .join("");

  // Suntikkan Navbar ke dalam <header id="navbar"></header>
  const navbarContainer = document.getElementById("navbar");
  if (navbarContainer) {
    navbarContainer.innerHTML = `
      <nav class="navbar">
        <div class="nav-container">
          <a href="index.html" class="brand">Karang Taruna Ngencek</a>
          <ul class="nav-links">${navLinksHTML}</ul>
        </div>
      </nav>
    `;
  }

  // Sekalian suntikkan Footer ke dalam <footer id="footer"></footer>
  const footerContainer = document.getElementById("footer");
  if (footerContainer) {
    footerContainer.innerHTML = `
      &copy; 2026 Karang Taruna Dusun Ngencek, Desa Kalikuto, Kec. Grabag, Kab. Magelang.
    `;
  }
});