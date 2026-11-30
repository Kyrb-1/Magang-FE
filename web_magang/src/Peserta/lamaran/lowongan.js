function namaPerusahaan(lowongan) {
  if (lowongan.nama_perusahaan) return lowongan.nama_perusahaan;
  if (typeof lowongan.perusahaan === "string") return lowongan.perusahaan;

  return lowongan.perusahaan?.nama ?? lowongan.perusahaan?.nama_perusahaan ?? "";
}

function durasiLowongan(lowongan) {
  if (lowongan.durasi) return lowongan.durasi;

  return lowongan.durasi_bulan ? `${lowongan.durasi_bulan} bulan` : "";
}

export function normalisasiLowonganLamaran(lowongan) {
  if (!lowongan) return null;

  return {
    ...lowongan,
    posisi: lowongan.posisi || lowongan.judul || "",
    nama_perusahaan: namaPerusahaan(lowongan),
    sistem_kerja: lowongan.sistem_kerja || lowongan.tipe_kerja || "",
    durasi: durasiLowongan(lowongan),
    batas_pendaftaran: lowongan.batas_pendaftaran || lowongan.tanggal_tutup || "",
  };
}
