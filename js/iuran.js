function formatRupiah(nilai) {
  return "Rp " + Number(nilai || 0).toLocaleString("id-ID");
}

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function initIuranPage() {
  const tbody = document.getElementById("iuran-tbody");
  const metaEl = document.getElementById("iuran-meta");
  if (!tbody) return;

  let payload;
  try {
    const res = await fetch("data/iuran-pengajian.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    payload = await res.json();
  } catch (err) {
    if (metaEl) metaEl.textContent = "Gagal memuat data iuran.";
    tbody.innerHTML = `<tr><td colspan="6">File <code>data/iuran-pengajian.json</code> belum ditemukan atau gagal dimuat. Jalankan dulu <code>python py/simulasi_iuran.py</code> lewat Live Server.</td></tr>`;
    return;
  }

  const tarif = payload.tarif || { A: 200000, B: 150000 };
  const warga = Array.isArray(payload.data) ? payload.data : [];

  if (metaEl) {
    metaEl.textContent = `Periode: ${payload.periode || "-"} • Update: ${payload.update || "-"} • Kategori A: ${formatRupiah(tarif.A)} | Kategori B: ${formatRupiah(tarif.B)}`;
  }

  // Hitung rekap keseluruhan
  let sudahCount = 0;
  let belumCount = 0;
  let totalTerkumpul = 0;
  let totalSisa = 0;

  warga.forEach((item) => {
    const nilai = tarif[item.kategori] || 0;
    if (item.status === "sudah") {
      sudahCount += 1;
      totalTerkumpul += nilai;
    } else {
      belumCount += 1;
      totalSisa += nilai;
    }
  });

  const totalWarga = warga.length;
  const persen = totalWarga > 0 ? Math.round((sudahCount / totalWarga) * 100) : 0;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText("stat-total", `${totalWarga} orang`);
  setText("stat-sudah", `${sudahCount} orang`);
  setText("stat-terkumpul", formatRupiah(totalTerkumpul));
  setText("stat-belum", `${belumCount} orang`);
  setText("stat-sisa", formatRupiah(totalSisa));
  setText("stat-persen", `${persen}%`);

  let selectedRt = "ALL";
  let selectedStatus = "all";
  let searchQuery = "";

  function renderRows() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = warga.filter((item) => {
      const matchRt = selectedRt === "ALL" || item.rt === selectedRt;
      const matchStatus = selectedStatus === "all" || item.status === selectedStatus;
      const matchSearch =
        !q ||
        String(item.id || "").toLowerCase().includes(q) ||
        String(item.nama || "").toLowerCase().includes(q);
      return matchRt && matchStatus && matchSearch;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6">Tidak ada data yang cocok dengan filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((item) => {
        const kat = String(item.kategori || "").toUpperCase();
        const katClass = kat === "A" ? "kat-pill kat-a" : "kat-pill kat-b";
        const nominal = tarif[kat] ?? tarif[item.kategori] ?? 0;
        const isSudah = item.status === "sudah";
        const badgeClass = isSudah ? "status-badge is-sudah" : "status-badge is-belum";
        const labelStatus = isSudah ? "Sudah" : "Belum";

        return `
          <tr>
            <td><code>${escapeHtml(item.id)}</code></td>
            <td><strong>${escapeHtml(item.nama)}</strong></td>
            <td>${escapeHtml(item.rt)}</td>
            <td><span class="${katClass}">${escapeHtml(kat || "-")}</span></td>
            <td>${formatRupiah(nominal)}</td>
            <td><span class="${badgeClass}">${labelStatus}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  document.querySelectorAll("#rt-filters .filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#rt-filters .filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedRt = btn.dataset.rt;
      renderRows();
    });
  });

  document.querySelectorAll("#status-filters .filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#status-filters .filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedStatus = btn.dataset.status;
      renderRows();
    });
  });

  const searchInput = document.getElementById("iuran-search");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderRows();
    });
  }

  renderRows();
}