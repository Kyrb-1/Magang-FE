export const statusPerusahaanOptions = [
  { value: "", label: "Semua status" },
  { value: "pending", label: "Menunggu" },
  { value: "aktif", label: "Aktif" },
  { value: "ditolak", label: "Ditolak" },
  { value: "nonaktif", label: "Nonaktif" },
];

const statusPerusahaanMeta = {
  pending: { label: "Menunggu", tone: "warning" },
  aktif: { label: "Aktif", tone: "success" },
  ditolak: { label: "Ditolak", tone: "danger" },
  nonaktif: { label: "Nonaktif", tone: "neutral" },
};

export function readStatusPerusahaan(status) {
  return statusPerusahaanMeta[status] ?? { label: status || "—", tone: "neutral" };
}

export const ringkasanPerusahaanKosong = {
  pending: 0,
  aktif: 0,
  ditolak: 0,
  nonaktif: 0,
};

export const ringkasanPerusahaan = [
  { key: "pending", label: "Menunggu", tone: "warning" },
  { key: "aktif", label: "Aktif", tone: "success" },
  { key: "ditolak", label: "Ditolak", tone: "danger" },
  { key: "nonaktif", label: "Nonaktif", tone: "neutral" },
];

const statusLowonganMeta = {
  buka: { label: "Dibuka", tone: "success" },
  tutup: { label: "Ditutup", tone: "neutral" },
};

export function readStatusLowongan(lowongan) {
  if (lowongan?.status_pendaftaran === "aktif") {
    return { label: "Dibuka", tone: "success" };
  }

  return statusLowonganMeta[lowongan?.status] ?? { label: "Ditutup", tone: "neutral" };
}
