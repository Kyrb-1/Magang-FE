export const statusLabels = {
  aktif: "Dibuka",
  belum: "Belum dibuka",
  ditutup: "Ditutup",
};

export const statusTones = {
  aktif: "success",
  belum: "warning",
  ditutup: "neutral",
};

export const lamaranInfo = {
  menunggu: { label: "Lamaran menunggu verifikasi", tone: "warning" },
  diproses: { label: "Lamaran sedang diproses", tone: "info" },
  diterima: { label: "Lamaran diterima", tone: "success" },
  ditolak: { label: "Lamaran ditolak", tone: "danger" },
  dibatalkan: { label: "Lamaran dibatalkan", tone: "neutral" },
};

export const statusFilterOptions = [
  { value: "", label: "Semua status" },
  { value: "aktif", label: "Dibuka" },
  { value: "ditutup", label: "Ditutup" },
];

export const sortOptions = [
  { value: "batas", label: "Batas pendaftaran terdekat" },
  { value: "kuota", label: "Sisa kuota terbanyak" },
  { value: "perusahaan", label: "Nama perusahaan A–Z" },
];
