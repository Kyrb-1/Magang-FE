export const statusFilterOptions = [
  { value: "", label: "Semua status" },
  { value: "menunggu", label: "Menunggu" },
  { value: "diproses", label: "Diproses" },
  { value: "diterima", label: "Diterima" },
  { value: "ditolak", label: "Ditolak" },
];

const statusMeta = {
  menunggu: { label: "Menunggu", tone: "warning" },
  pending: { label: "Menunggu", tone: "warning" },
  diproses: { label: "Diproses", tone: "neutral" },
  proses: { label: "Diproses", tone: "neutral" },
  review: { label: "Diproses", tone: "neutral" },
  ditinjau: { label: "Diproses", tone: "neutral" },
  diterima: { label: "Diterima", tone: "success" },
  accepted: { label: "Diterima", tone: "success" },
  approved: { label: "Diterima", tone: "success" },
  ditolak: { label: "Ditolak", tone: "warning" },
  rejected: { label: "Ditolak", tone: "warning" },
  dibatalkan: { label: "Dibatalkan", tone: "neutral" },
  cancelled: { label: "Dibatalkan", tone: "neutral" },
  canceled: { label: "Dibatalkan", tone: "neutral" },
};

export function readStatusPendaftar(status) {
  if (!status) return { label: "—", tone: "neutral" };

  const key = String(status).toLowerCase();

  if (statusMeta[key]) return statusMeta[key];

  const label = key
    .split(/[_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return { label, tone: "neutral" };
}
