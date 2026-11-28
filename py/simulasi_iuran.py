from datetime import datetime
import json
from pathlib import Path
import random

BASE_DIR = Path(__file__).resolve().parent.parent
FILE_JSON = BASE_DIR / "data" / "iuran-pengajian.json"

NAMA_DEPAN = [
    "Ahmad",
    "Budi",
    "Slamet",
    "Hendra",
    "Eko",
    "Agus",
    "Wahyu",
    "Rizky",
    "Siti",
    "Sri",
    "Dewi",
    "Nur",
    "Ratna",
    "Yuli",
    "Indah",
    "Fitri",
    "Joko",
    "Dedi",
    "Bambang",
    "Adi",
    "Lestari",
    "Wati",
    "Mega",
    "Rina",
    "Fauzi",
    "Taufik",
    "Rudi",
    "Dian",
    "Ayu",
    "Nisa",
    "Hadi",
    "Yusuf",
    "Lina",
    "Sari",
    "Bagus",
    "Tono",
    "Putri",
    "Anwar",
    "Rizal",
    "Wulan",
    "Hasan",
    "Maya",
    "Tari",
    "Dono",
    "Nadia",
    "Farhan",
    "Retno",
    "Kiki",
    "Cahyo",
    "Ira",
    "Bayu",
    "Nina",
]

BULAN = {
    1: "Jan",
    2: "Feb",
    3: "Mar",
    4: "Apr",
    5: "Mei",
    6: "Jun",
    7: "Jul",
    8: "Agu",
    9: "Sep",
    10: "Okt",
    11: "Nov",
    12: "Des",
}


def tanggal_sekarang() -> str:
  now = datetime.now()
  return f"{now.day:02d} {BULAN[now.month]} {now.year}"


def rupiah(nilai: int) -> str:
  return f"Rp {nilai:,}".replace(",", ".")


def buat_simulasi(seed: int = 2026) -> dict:
  rng = random.Random(seed)
  rt_config = [
      ("RT 11", "11", 13),
      ("RT 12", "12", 13),
      ("RT 13", "13", 12),
      ("RT 14", "14", 12),
  ]  # Total = 50 orang

  nama_pool = NAMA_DEPAN.copy()
  rng.shuffle(nama_pool)

  warga = []
  idx = 0
  for rt_label, kode_rt, jumlah in rt_config:
    for urut in range(1, jumlah + 1):
      warga.append({
          "id": f"{kode_rt}-{urut:02d}",
          "nama": nama_pool[idx],
          "rt": rt_label,
          "kategori": rng.choice(["A", "B"]),
          "status": "sudah" if rng.random() < 0.5 else "belum",
      })
      idx += 1

  now = datetime.now()
  return {
      "periode": f"{BULAN[now.month]} {now.year}",
      "update": tanggal_sekarang(),
      "tarif": {"A": 200000, "B": 150000},
      "data": warga,
  }


def cetak_rekap(payload: dict) -> None:
  tarif = payload["tarif"]
  warga = payload["data"]

  sudah_list = [x for x in warga if x["status"] == "sudah"]
  belum_list = [x for x in warga if x["status"] == "belum"]

  terkumpul = sum(tarif[x["kategori"]] for x in sudah_list)
  sisa = sum(tarif[x["kategori"]] for x in belum_list)

  print(
      f"\n=== REKAP IURAN ({payload['periode']} | Update:"
      f" {payload['update']}) ==="
  )
  print(f"Total: {len(warga)} | Sudah: {len(sudah_list)} | Belum: {len(belum_list)}")
  print(
      f"Terkumpul: {rupiah(terkumpul)} | Belum Terkumpul: {rupiah(sisa)}"
  )

  for rt in ["RT 11", "RT 12", "RT 13", "RT 14"]:
    orang_rt = [x for x in warga if x["rt"] == rt]
    sudah_rt = sum(1 for x in orang_rt if x["status"] == "sudah")
    kas_rt = sum(
        tarif[x["kategori"]] for x in orang_rt if x["status"] == "sudah"
    )
    print(
        f"  - {rt}: {sudah_rt}/{len(orang_rt)} sudah (masuk: {rupiah(kas_rt)})"
    )


def main() -> None:
  payload = buat_simulasi()
  FILE_JSON.parent.mkdir(parents=True, exist_ok=True)
  FILE_JSON.write_text(
      json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
  )
  print(f"Tersimpan di: {FILE_JSON}")
  cetak_rekap(payload)


if __name__ == "__main__":
  main()