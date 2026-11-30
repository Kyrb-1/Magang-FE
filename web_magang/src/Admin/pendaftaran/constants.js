export const statusFilterOptions = [
  { value: "", label: "Semua status" },
  { value: "menunggu", label: "Menunggu" },
  { value: "diterima", label: "Diterima" },
  { value: "ditolak", label: "Ditolak" },
  { value: "dibatalkan", label: "Dibatalkan" },
];

const statusMeta = {
  menunggu: { label: "Menunggu", tone: "warning" },
  pending: { label: "Menunggu", tone: "warning" },
  diterima: { label: "Diterima", tone: "success" },
  accepted: { label: "Diterima", tone: "success" },
  ditolak: { label: "Ditolak", tone: "danger" },
  rejected: { label: "Ditolak", tone: "danger" },
  dibatalkan: { label: "Dibatalkan", tone: "neutral" },
  cancelled: { label: "Dibatalkan", tone: "neutral" },
  canceled: { label: "Dibatalkan", tone: "neutral" },
};

export function readStatusPendaftaran(status) {
  if (!status) return { label: "—", tone: "neutral" };

  const key = String(status).toLowerCase();

  if (statusMeta[key]) return statusMeta[key];

  const label = key
    .split(/[_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return { label, tone: "neutral" };
}
