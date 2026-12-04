const formatAngka = (n) => new Intl.NumberFormat("id-ID").format(Number(n) || 0);

function formatRupiah(nilai) {
  return "Rp " + formatAngka(nilai);
}

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderCapaian(persen, totalWarga, jumlahRt) {
  const clamped = Math.max(0, Math.min(100, Number(persen) || 0));
  const elPersen = document.getElementById("stat-persen");
  const elSub = document.getElementById("stat-capaian-sub");
  const elBar = document.getElementById("capaian-progress-fill");
  const progressBar = document.getElementById("stat-progress-bar");
  
  if (progressBar) progressBar.style.width = `${persen}%`;
  if (elPersen) elPersen.textContent = `${clamped}%`;
  if (elSub) elSub.textContent = `${jumlahRt} RT aktif • ${totalWarga} warga`;
  if (elBar) elBar.style.width = `${clamped}%`;
}

function renderEmptyRow(tbody, onReset) {
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="6" style="padding: 24px 14px; text-align: center; color: #64748B;">
        <div style="font-weight: 600; color: #334155; margin-bottom: 4px;">
          Data warga tidak ditemukan
        </div>
        <div style="font-size: 13px; margin-bottom: 12px;">
          Coba ubah kata kunci pencarian atau reset filter RT &amp; status.
        </div>
        <button
          type="button"
          id="btn-reset-iuran"
          style="padding: 6px 14px; border-radius: 7px; border: 1px solid #CBD5E1; background: #FFFFFF; color: #1E3A8A; font-size: 13px; font-weight: 600; cursor: pointer;"
        >
          Reset Filter
        </button>
      </td>
    </tr>
  `;

  document.getElementById("btn-reset-iuran")?.addEventListener("click", onReset);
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

  let sudahCount = 0;
  let belumCount = 0;
  let totalTerkumpul = 0;
  let totalSisa = 0;
  const rtSet = new Set();

  warga.forEach((item) => {
    if (item.rt) rtSet.add(item.rt);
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
  renderCapaian(persen, totalWarga, rtSet.size || 4);

  let selectedRt = "ALL";
  let selectedStatus = "all";
  let searchQuery = "";

  function resetFilters() {
    selectedRt = "ALL";
    selectedStatus = "all";
    searchQuery = "";

    document.querySelectorAll("#rt-filters .filter-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.rt === "ALL");
    });
    document.querySelectorAll("#status-filters .filter-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.status === "all");
    });

    const searchInput = document.getElementById("iuran-search");
    if (searchInput) searchInput.value = "";

    renderRows();
  }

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
      renderEmptyRow(tbody, resetFilters);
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
            <td class="col-nominal">${formatRupiah(nominal)}</td>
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