let AGENDA_V2_ITEMS = [
  {
    id: "ag-1",
    day: "05",
    month: "DES",
    isoStart: "20261205T070000",
    isoEnd: "20261205T103000",
    title: "Kerja Bakti Bersih Saluran Air & Jalan Dusun",
    time: "07.00 WIB – Selesai",
    location: "Titik Kumpul: Balai Dusun Ngencek"
  },
  {
    id: "ag-2",
    day: "12",
    month: "DES",
    isoStart: "20261212T193000",
    isoEnd: "20261212T220000",
    title: "Pengajian Rutin & Laporan Kas Bulanan Warga",
    time: "19.30 WIB (Ba'da Isya)",
    location: "Masjid Al-Ikhlas Ngencek"
  },
  {
    id: "ag-3",
    day: "27",
    month: "DES",
    isoStart: "20261227T193000",
    isoEnd: "20261227T223000",
    title: "Musyawarah Karang Taruna & Penyusunan Proker 2027",
    time: "19.30 WIB – Selesai",
    location: "Serambi Balai Dusun Ngencek"
  },
  {
    id: "ag-4",
    day: "05",
    month: "JAN",
    isoStart: "20270105T193000",
    isoEnd: "20270105T223000",
    title: "Njogett",
    time: "19.30 WIB – Selesai",
    location: "Serambi Balai Dusun Ngencek"
  }
];

let DOKUMENTASI_V2_ITEMS = [
  {
    id: "doc-1",
    category: "Berita Acara",
    badgeClass: "berita",
    date: "17 Agustus 2026",
    location: "Balai Dusun Ngencek",
    image: "assets/img/hut-ri-81.jpg",
    title: "Rapat Rutin & Evaluasi Akhir Tahun",
    excerpt: "Rekap program kerja sepanjang tahun, evaluasi kendala lapangan, serta pemantapan agenda penutup tahun.",
    content: `
      <p>Rapat rutin pengurus dan anggota Karang Taruna Dusun Ngencek telah dilaksanakan sebagai forum evaluasi bersama atas seluruh rangkaian kegiatan yang berjalan sepanjang tahun.</p>
      <h4>Poin Utama Pembahasan:</h4>
      <ul>
        <li><strong>Evaluasi Kepanitiaan HUT RI ke-81:</strong> Seluruh rangkaian lomba warga dan malam tirakatan berjalan tertib dengan partisipasi aktif dari seluruh RT.</li>
        <li><strong>Transparansi Kas &amp; Iuran Pengajian:</strong> Tingkat ketertiban iuran bulanan warga meningkat dibanding semester sebelumnya.</li>
        <li><strong>Pemantapan Agenda Penutup Tahun:</strong> Fokus kegiatan akhir tahun diarahkan pada kerja bakti antisipasi musim hujan dan pengajian rutin.</li>
      </ul>
      <p>Seluruh notulensi rapat telah disepakati bersama oleh ketua RT setempat dan pengurus Karang Taruna sebagai acuan program kerja periode berikutnya.</p>
    `
  },
  {
    id: "doc-2",
    category: "Catatan Lapangan",
    badgeClass: "lapangan",
    date: "05 Desember 2026",
    location: "Wilayah RT 01 – RT 04 Ngencek",
    image: "assets/img/05-des-bersih-dusun.jpg",
    title: "Kerja Bakti Bersih Lingkungan & Saluran Air",
    excerpt: "Pemuda dan warga turun bersama menyisir saluran air serta fasilitas umum sebelum musim hujan.",
    content: `
      <p>Dalam rangka menjaga kebersihan lingkungan sekaligus mencegah genangan air saat curah hujan tinggi, pemuda Karang Taruna bersama warga Dusun Ngencek melaksanakan kerja bakti massal.</p>
      <h4>Sasaran Kegiatan Lapangan:</h4>
      <ul>
        <li><strong>Normalisasi Drainase:</strong> Pembersihan endapan lumpur, sampah daun, dan ranting di sepanjang selokan utama dusun.</li>
        <li><strong>Perapihan Area Fasilitas Umum:</strong> Pemangkasan dahan pohon yang terlalu rendah di sekitar jalan utama dan halaman balai dusun.</li>
        <li><strong>Sinergi Antar-RT:</strong> Pembagian tim kerja secara merata di tiap titik rawan sumbatan air agar pekerjaan selesai tepat waktu.</li>
      </ul>
      <p>Terima kasih kepada seluruh warga yang turut hadir serta ibu-ibu warga yang telah menyiapkan konsumsi gotong royong.</p>
    `
  }
];

let v2ToastTimer;
let v2DrawerBound = false;

async function muatDataDariJson() {
  try {
    const resAgenda = await fetch("data/agenda.json", { cache: "no-store" });
    if (resAgenda.ok) {
      const jsonAgenda = await resAgenda.json();
      if (Array.isArray(jsonAgenda.agenda) && jsonAgenda.agenda.length > 0) {
        AGENDA_V2_ITEMS = jsonAgenda.agenda;
      }
    }
  } catch {
    // Gunakan AGENDA_V2_ITEMS bawaan jika belum ada file JSON atau dibuka via file://
  }

  try {
    const resDoc = await fetch("data/dokumentasi.json", { cache: "no-store" });
    if (resDoc.ok) {
      const jsonDoc = await resDoc.json();
      if (Array.isArray(jsonDoc.dokumentasi) && jsonDoc.dokumentasi.length > 0) {
        DOKUMENTASI_V2_ITEMS = jsonDoc.dokumentasi;
      }
    }
  } catch {
    // Gunakan DOKUMENTASI_V2_ITEMS bawaan jika belum ada file JSON atau dibuka via file://
  }
}

function hitungCountdownOtomatis(isoStart, fallbackText = "Terjadwal") {
  if (!isoStart || typeof isoStart !== "string" || isoStart.length < 8) {
    return fallbackText;
  }

  const year = Number(isoStart.slice(0, 4));
  const month = Number(isoStart.slice(4, 6)) - 1;
  const day = Number(isoStart.slice(6, 8));

  if (!year || month < 0 || month > 11 || !day) {
    return fallbackText;
  }

  const targetDate = new Date(year, month, day);
  if (Number.isNaN(targetDate.getTime())) {
    return fallbackText;
  }

  const now = new Date();
  const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.round((targetDate - todayDate) / msPerDay);

  if (diffDays < 0) return "Sudah Lewat";
  if (diffDays === 0) return "Hari Ini";
  if (diffDays === 1) return "Besok";
  if (diffDays < 7) return `${diffDays} Hari Lagi`;
  if (diffDays < 28) {
    const weeks = Math.round(diffDays / 7);
    return `${weeks} Minggu Lagi`;
  }

  const monthDiff =
    (targetDate.getFullYear() - todayDate.getFullYear()) * 12 +
    (targetDate.getMonth() - todayDate.getMonth());

  if (monthDiff === 1) return "Bulan Depan";
  if (monthDiff > 1 && targetDate.getFullYear() === todayDate.getFullYear()) {
    return `${monthDiff} Bulan Lagi`;
  }
  if (targetDate.getFullYear() > todayDate.getFullYear()) {
    return "Tahun Depan";
  }

  return `${Math.max(1, Math.round(diffDays / 30))} Bulan Lagi`;
}

function v2FallbackSVG(title, accentColor) {
  const safeTitle = String(title).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f1f5f9"/>
        <stop offset="100%" stop-color="#e2e8f0"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#g)"/>
    <circle cx="400" cy="195" r="38" fill="${accentColor}" fill-opacity="0.12"/>
    <text x="400" y="203" font-family="sans-serif" font-size="26" text-anchor="middle" fill="${accentColor}">📸</text>
    <text x="400" y="262" font-family="sans-serif" font-size="17" font-weight="700" text-anchor="middle" fill="#334155">${safeTitle}</text>
    <text x="400" y="286" font-family="sans-serif" font-size="13" text-anchor="middle" fill="#64748b">Dokumentasi Karang Taruna Ngencek</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function v2ShowToast(msg) {
  const toast = document.getElementById("v2-toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(v2ToastTimer);
  v2ToastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function v2DownloadICS(id) {
  const item = AGENDA_V2_ITEMS.find((a) => a.id === id);
  if (!item) return;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Karang Taruna Ngencek//Agenda//ID",
    "BEGIN:VEVENT",
    `SUMMARY:${item.title}`,
    `DTSTART:${item.isoStart}`,
    `DTEND:${item.isoEnd}`,
    `LOCATION:${item.location}`,
    `DESCRIPTION:Agenda resmi Karang Taruna Dusun Ngencek (${item.time})`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${item.id}-karang-taruna-ngencek.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  v2ShowToast("File jadwal kalender (.ics) berhasil diunduh");
}

function v2ShareWA(id) {
  const item = AGENDA_V2_ITEMS.find((a) => a.id === id);
  if (!item) return;

  const yearFromIso = item.isoStart && item.isoStart.length >= 4 ? item.isoStart.slice(0, 4) : "2026";
  const text = `*UNDANGAN KEGIATAN KARANG TARUNA NGENCEK*\n\n📌 *${item.title}*\n🗓 Tanggal: ${item.day} ${item.month} ${yearFromIso}\n🕒 Waktu: ${item.time}\n📍 Tempat: ${item.location}\n\nDimohon kehadiran dan partisipasi rekan-rekan pemuda serta warga. Terima kasih.`;
  navigator.clipboard.writeText(text).then(() => {
    v2ShowToast("Teks undangan WA berhasil disalin!");
  });
}

function v2OpenDrawer(id) {
  const doc = DOKUMENTASI_V2_ITEMS.find((d) => d.id === id);
  const backdrop = document.getElementById("v2-drawer-backdrop");
  const drawerBody = document.getElementById("v2-drawer-body");
  const drawerCategory = document.getElementById("v2-drawer-category");
  if (!doc || !backdrop || !drawerBody || !drawerCategory) return;

  const accent = doc.badgeClass === "berita" ? "#2563eb" : "#059669";
  const fallback = v2FallbackSVG(doc.title, accent);

  drawerCategory.textContent = doc.category;
  drawerBody.innerHTML = `
    <img class="v2-drawer-hero" src="${doc.image}" alt="${doc.title}" onerror="this.onerror=null;this.src='${fallback}';" />
    <h2 class="v2-drawer-title" id="v2-drawer-title">${doc.title}</h2>
    <div class="v2-drawer-meta">📅 ${doc.date} &nbsp;•&nbsp; 📍 ${doc.location}</div>
    <div class="v2-drawer-text">${doc.content}</div>
  `;
  backdrop.classList.add("open");
  backdrop.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function v2CloseDrawer() {
  const backdrop = document.getElementById("v2-drawer-backdrop");
  if (!backdrop) return;
  backdrop.classList.remove("open");
  backdrop.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function bindV2DrawerOnce() {
  if (v2DrawerBound) return;
  v2DrawerBound = true;

  document.addEventListener("click", (e) => {
    if (e.target.closest("#v2-drawer-close")) {
      v2CloseDrawer();
      return;
    }
    const backdrop = document.getElementById("v2-drawer-backdrop");
    if (backdrop && e.target === backdrop) {
      v2CloseDrawer();
    }
  });

  document.addEventListener("keydown", (e) => {
    const backdrop = document.getElementById("v2-drawer-backdrop");
    if (e.key === "Escape" && backdrop && backdrop.classList.contains("open")) {
      v2CloseDrawer();
    }
  });
}

function renderV2AgendaCards(container) {
  container.innerHTML = AGENDA_V2_ITEMS.map((item) => `
    <article class="v2-agenda-card">
      <div class="v2-date-badge">
        <span class="v2-date-day">${item.day}</span>
        <span class="v2-date-month">${item.month}</span>
      </div>
      <div class="v2-agenda-body">
        <div class="v2-agenda-meta-top">
          <span class="v2-countdown-pill">${hitungCountdownOtomatis(item.isoStart)}</span>
        </div>
        <h3 class="v2-agenda-title">${item.title}</h3>
        <div class="v2-agenda-info">
          <span>🕒 ${item.time}</span>
          <span>📍 ${item.location}</span>
        </div>
        <div class="v2-agenda-actions">
          <button type="button" class="v2-btn-mini primary" data-v2-ics="${item.id}">📅 Ingatkan</button>
          <button type="button" class="v2-btn-mini" data-v2-wa="${item.id}">💬 Salin WA</button>
        </div>
      </div>
    </article>
  `).join("");

  container.querySelectorAll("[data-v2-ics]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      v2DownloadICS(btn.dataset.v2Ics);
    });
  });

  container.querySelectorAll("[data-v2-wa]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      v2ShareWA(btn.dataset.v2Wa);
    });
  });
}

function renderV2Dokumentasi(filter = "all") {
  const container = document.getElementById("doc-container");
  if (!container) return;

  const filtered = filter === "all"
    ? DOKUMENTASI_V2_ITEMS
    : DOKUMENTASI_V2_ITEMS.filter((d) => d.category === filter);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="v2-empty-state">
        <p>Belum ada catatan pada kategori <strong>${filter}</strong>.</p>
        <button type="button" class="v2-btn-mini primary" id="v2-reset-filter">Tampilkan Semua Catatan</button>
      </div>
    `;
    const resetBtn = document.getElementById("v2-reset-filter");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        const allTab = document.querySelector('.v2-tab-btn[data-filter="all"]');
        if (allTab) allTab.click();
      });
    }
    return;
  }

  container.innerHTML = filtered.map((doc) => {
    const accent = doc.badgeClass === "berita" ? "#2563eb" : "#059669";
    const fallback = v2FallbackSVG(doc.title, accent);
    return `
      <article class="v2-doc-card" data-v2-doc="${doc.id}">
        <div class="v2-doc-thumb-wrap">
          <img src="${doc.image}" alt="${doc.title}" onerror="this.onerror=null;this.src='${fallback}';" />
          <span class="v2-doc-badge ${doc.badgeClass}">${doc.category}</span>
        </div>
        <div class="v2-doc-content">
          <div class="v2-doc-meta">
            <span>📅 ${doc.date}</span>
            <span>•</span>
            <span>📍 ${doc.location}</span>
          </div>
          <h3 class="v2-doc-title">${doc.title}</h3>
          <p class="v2-doc-excerpt">${doc.excerpt}</p>
          <div class="v2-doc-footer">
            <span class="v2-read-link">Baca Catatan <span>→</span></span>
          </div>
        </div>
      </article>
    `;
  }).join("");

  container.querySelectorAll("[data-v2-doc]").forEach((card) => {
    card.addEventListener("click", () => v2OpenDrawer(card.dataset.v2Doc));
  });
}

function initV2Tabs() {
  const tabButtons = document.querySelectorAll(".v2-tab-btn");
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderV2Dokumentasi(btn.dataset.filter);
    });
  });
}

async function renderAgendaJikaAda() {
  bindV2DrawerOnce();
  await muatDataDariJson();

  const wadahAgenda = document.getElementById("wadah-agenda");
  if (wadahAgenda) {
    renderV2AgendaCards(wadahAgenda);
  }

  const docContainer = document.getElementById("doc-container");
  if (docContainer) {
    initV2Tabs();
    renderV2Dokumentasi("all");
  }
}

renderAgendaJikaAda();