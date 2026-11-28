from pathlib import Path
import json
import sys
from simulasi_iuran import FILE_JSON, cetak_rekap, tanggal_sekarang


def main() -> None:
  if not FILE_JSON.exists():
    print(
        "data/iuran-pengajian.json belum ada. Jalankan simulasi_iuran.py dulu."
    )
    return

  args = sys.argv[1:]
  if not args:
    cetak_rekap(json.loads(FILE_JSON.read_text(encoding="utf-8")))
    return

  if args[-1].strip().lower() in {"sudah", "belum"}:
    status_baru = args[-1].strip().lower()
    targets = args[:-1]
  else:
    status_baru = "sudah"
    targets = args

  if not targets:
    print("Cara pakai:")
    print("  python setor.py                         (cek rekap)")
    print("  python setor.py 11-01 sudah             (ubah 1 orang jadi sudah)")
    print(
        "  python setor.py 13-11 13-12 14-03 sudah (ubah banyak sekaligus)"
    )
    print("  python setor.py 11-01 belum             (ubah jadi belum)")
    return

  payload = json.loads(FILE_JSON.read_text(encoding="utf-8"))
  warga = payload["data"]
  ada_perubahan = False

  for raw_key in targets:
    key = raw_key.strip().lower()
    cocok = [
        x
        for x in warga
        if x["id"].lower() == key or x["nama"].lower() == key
    ]

    if not cocok:
      print(f"[SKIP] '{raw_key}' tidak ditemukan.")
      continue

    if len(cocok) > 1:
      print(f"[SKIP] '{raw_key}' cocok ke >1 nama, pakai ID uniknya:")
      for x in cocok:
        print(f"  - ID {x['id']} | {x['nama']} ({x['rt']}) -> {x['status']}")
      continue

    orang = cocok[0]
    orang["status"] = status_baru
    ada_perubahan = True
    print(
        f"[OK] [{orang['id']}] {orang['nama']} ({orang['rt']},"
        f" Kat {orang['kategori']}) -> {status_baru}"
    )

  if ada_perubahan:
    payload["update"] = tanggal_sekarang()
    FILE_JSON.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

  cetak_rekap(payload)


if __name__ == "__main__":
  main()