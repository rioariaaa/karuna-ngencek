async function muatDetailArtikel() {
  const judulEl = document.getElementById("artikel-judul");
  if (!judulEl) return;

  const kategoriEl = document.getElementById("artikel-kategori");
  const metaEl = document.getElementById("artikel-meta");
  const gambarEl = document.getElementById("artikel-gambar");
  const isiEl = document.getElementById("artikel-isi");

  const slug = sessionStorage.getItem("artikelAktif") || "rapat-evaluasi";

  try {
    const res = await fetch("data/artikel.json");
    if (!res.ok) throw new Error("Gagal memuat data/artikel.json");

    const data = await res.json();
    const artikel = data[slug] || Object.values(data)[0];

    if (!artikel) {
      judulEl.textContent = "Tulisan tidak ditemukan";
      return;
    }

    if (kategoriEl) {
      kategoriEl.textContent = artikel.kategori || "CATATAN";
      if (artikel.badgeColor) kategoriEl.style.color = artikel.badgeColor;
    }

    judulEl.textContent = artikel.judul;

    if (metaEl) {
      const bagianMeta = [artikel.penulis, artikel.tanggal].filter(Boolean);
      metaEl.textContent = bagianMeta.join(" • ");
    }

    if (gambarEl && artikel.gambar) {
      gambarEl.src = artikel.gambar;
      gambarEl.alt = artikel.alt || artikel.judul;
    }

    if (isiEl && Array.isArray(artikel.paragraf)) {
      isiEl.innerHTML = artikel.paragraf
        .map((teks) => `<p style="margin: 0 0 18px 0;">${teks}</p>`)
        .join("");
    }
  } catch (err) {
    judulEl.textContent = "Gagal memuat tulisan";
    if (isiEl) {
      isiEl.innerHTML = `<p style="color: #64748B;">Periksa jalur file <code>data/artikel.json</code> atau jalankan lewat lokal server.</p>`;
    }
    console.error(err);
  }
}