async function renderAgendaJikaAda() {
  const wadahAgenda = document.getElementById("wadah-agenda");
  if (!wadahAgenda) return;

  try {
    const response = await fetch("data/agenda.json");
    if (!response.ok) throw new Error("Gagal memuat data/agenda.json");

    const data = await response.json();
    const daftar = Array.isArray(data.agenda_terdekat) ? data.agenda_terdekat : [];

    if (daftar.length === 0) {
      wadahAgenda.innerHTML = `<p style="color: #64748B; font-size: 14px;">Belum ada agenda terdekat.</p>`;
      return;
    }

    wadahAgenda.innerHTML = daftar
      .map((item) => {
        const isOranye = item.aksen === "oranye";
        const badgeStyle = isOranye
          ? "background: #F59E0B; color: #1E3A8A; padding: 10px 16px; border-radius: 8px; text-align: center; min-width: 60px;"
          : "background: #1E3A8A; color: #ffffff; border-radius: 8px; padding: 8px 12px; text-align: center; min-width: 54px;";

        const angkaStyle = isOranye
          ? "font-size: 18px; font-weight: bold;"
          : "font-size: 16px; font-weight: 800; line-height: 1.1;";

        const bulanStyle = isOranye
          ? "font-size: 11px; text-transform: uppercase;"
          : "font-size: 11px; font-weight: 700; letter-spacing: 0.5px;";

        const punyaJson = Boolean(item.notulen_json);
        const punyaPageLama = Boolean(item.notulen_page);
        const adaNotulen = punyaJson || punyaPageLama;

        const isiKartu = `
          <div style="${badgeStyle}">
            <div style="${angkaStyle}">${item.tanggal_angka}</div>
            <div style="${bulanStyle}">${item.bulan}</div>
          </div>
          <div style="flex: 1;">
            <div style="font-size: 16px; font-weight: 700; color: #0F172A;">${item.judul}</div>
            <div style="font-size: 13px; color: #64748B; margin-top: 4px;">
              📍 ${item.lokasi} &bull; 🕒 ${item.waktu}
            </div>
          </div>
          ${
            adaNotulen
              ? `<span style="font-size: 13px; font-weight: 600; color: #1E3A8A;">Lihat Notulen &rarr;</span>`
              : ""
          }
        `;

        if (punyaJson) {
          const encodedFile = encodeURIComponent(item.notulen_json);
          return `
            <a href="#notulen?file=${encodedFile}" data-page="notulen" data-notulen="${item.notulen_json}" class="agenda-link" style="display: flex; align-items: center; gap: 16px; text-decoration: none; color: inherit; background: #ffffff; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 20px;">
              ${isiKartu}
            </a>
          `;
        }

        if (punyaPageLama) {
          return `
            <a href="#${item.notulen_page}" data-page="${item.notulen_page}" class="agenda-link" style="display: flex; align-items: center; gap: 16px; text-decoration: none; color: inherit; background: #ffffff; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 20px;">
              ${isiKartu}
            </a>
          `;
        }

        return `
          <div style="display: flex; align-items: center; background: white; border: 1px solid #E2E8F0; border-radius: 10px; padding: 16px; gap: 16px;">
            ${isiKartu}
          </div>
        `;
      })
      .join("");
  } catch (error) {
    wadahAgenda.innerHTML = `<p style="color: #64748B; font-size: 14px;">Agenda belum dapat dimuat.</p>`;
    console.error(error);
  }
}