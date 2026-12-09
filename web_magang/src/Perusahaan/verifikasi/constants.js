export const statusVerifikasiOptions = [
  { value: "", label: "Semua status" },
  { value: "menunggu_verifikasi", label: "Menunggu verifikasi" },
  { value: "sedang_diverifikasi", label: "Sedang diverifikasi" },
  { value: "perlu_perbaikan", label: "Perlu perbaikan" },
  { value: "diterima", label: "Diterima" },
  { value: "ditolak", label: "Ditolak" },
  { value: "dibatalkan", label: "Dibatalkan" },
];

const statusVerifikasiMeta = {
  menunggu_verifikasi: { label: "Menunggu verifikasi", tone: "warning" },
  sedang_diverifikasi: { label: "Sedang diverifikasi", tone: "info" },
  perlu_perbaikan: { label: "Perlu perbaikan", tone: "warning" },
  diterima: { label: "Diterima", tone: "success" },
  ditolak: { label: "Ditolak", tone: "danger" },
  dibatalkan: { label: "Dibatalkan", tone: "neutral" },
};

export const statusDokumenSelesai = ["perlu_perbaikan", "diterima", "ditolak"];

export const aksiDokumen = [
  { status: "diterima", label: "Terima", butuhCatatan: false },
  { status: "perlu_perbaikan", label: "Minta perbaikan", butuhCatatan: true },
  { status: "ditolak", label: "Tolak", butuhCatatan: true },
];

export function readStatusVerifikasi(status, label) {
  if (!status) {
    return { label: label || "Belum diperiksa", tone: "neutral" };
  }

  const meta = statusVerifikasiMeta[status];

  if (meta) {
    return { label: label || meta.label, tone: meta.tone };
  }

  const fallback = String(status)
    .split(/[_\s]+/)
    .map((kata) => kata.charAt(0).toUpperCase() + kata.slice(1))
    .join(" ");

  return { label: label || fallback, tone: "neutral" };
}

export function readStatusDokumen(dokumen) {
  if (!dokumen?.ada) {
    return { label: "Belum diunggah", tone: "neutral" };
  }

  return readStatusVerifikasi(dokumen.status, dokumen.status_label);
}
