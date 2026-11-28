function ambilFileNotulenAktif() {
  const dariSession = sessionStorage.getItem("notulenAktif");
  if (dariSession) return dariSession;

  const hash = window.location.hash || "";
  const queryIndex = hash.indexOf("?");
  if (queryIndex !== -1) {
    const params = new URLSearchParams(hash.slice(queryIndex + 1));
    const fileParam = params.get("file");
    if (fileParam) return fileParam;
  }

  return "";
}

function renderListNotulen(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return `<p style="color: #64748B; font-size: 14px;">Belum ada catatan.</p>`;
  }

  return `<ul style="padding-left: 20px; color: #334155; font-size: 14px; margin: 0;">${items
    .map((poin) => `<li style="margin-bottom: 6px;">${poin}</li>`)
    .join("")}</ul>`;
}

async function muatDetailNotulen(filePath) {
  const app = document.getElementById("app");
  if (!app) return;

  const targetFile = filePath || ambilFileNotulenAktif();
  if (!targetFile) {
    app.innerHTML = `
      <div class="page-header">
        <h2>File notulen belum dipilih</h2>
        <p><a href="#program-kegiatan" data-page="program-kegiatan">&larr; Kembali ke Program Kegiatan</a></p>
      </div>
    `;
    return;
  }

  app.innerHTML = `<p style="color: #64748B; font-size: 14px;">Memuat notulen rapat...</p>`;

  try {
    const res = await fetch(targetFile);
    if (!res.ok) throw new Error("Gagal memuat file notulen");

    const n = await res.json();

    const metaBagian = [
      n.tanggal ? `<strong>Hari/Tanggal:</strong> ${n.tanggal}` : "",
      n.waktu ? `<strong>Waktu:</strong> ${n.waktu}` : "",
      n.lokasi ? `<strong>Tempat:</strong> ${n.lokasi}` : "",
      n.pimpinan ? `<strong>Pimpinan:</strong> ${n.pimpinan}` : ""
    ]
      .filter(Boolean)
      .join(" &bull; ");

    app.innerHTML = `
      <div style="margin-bottom: 16px;">
        <a href="#program-kegiatan" data-page="program-kegiatan" style="display: inline-block; text-decoration: none; font-size: 13px; font-weight: 600; color: #1E3A8A;">
          &larr; Kembali ke Program Kegiatan
        </a>
      </div>

      <div class="page-header">
        <span class="badge-top">Notulen Rapat</span>
        <h1>${n.judul || "Notulen Rapat"}</h1>
        ${metaBagian ? `<p>${metaBagian}</p>` : ""}
      </div>

      <div class="page-header" style="margin-top: 16px;">
        <h2 style="font-size: 18px; color: #1E3A8A; margin-bottom: 10px;">Agenda Pembahasan</h2>
        ${renderListNotulen(n.agenda)}
      </div>

      <div class="page-header" style="margin-top: 16px;">
        <h2 style="font-size: 18px; color: #1E3A8A; margin-bottom: 10px;">Hasil &amp; Keputusan Rapat</h2>
        ${renderListNotulen(n.keputusan)}
      </div>

      ${
        n.catatan_tambahan
          ? `<div class="page-header" style="margin-top: 16px;">
               <h2 style="font-size: 18px; color: #1E3A8A; margin-bottom: 8px;">Catatan Tambahan</h2>
               <p style="margin: 0; color: #334155; font-size: 14px;">${n.catatan_tambahan}</p>
             </div>`
          : ""
      }
    `;
  } catch (err) {
    app.innerHTML = `
      <div class="page-header">
        <h2>Notulen tidak dapat dimuat</h2>
        <p>File <code>${targetFile}</code> tidak ditemukan atau format JSON-nya belum sesuai.</p>
        <p><a href="#program-kegiatan" data-page="program-kegiatan">&larr; Kembali ke Program Kegiatan</a></p>
      </div>
    `;
    console.error(err);
  }
}