export const tampilkanOptions = [
  { value: "siap", label: "Siap diputuskan" },
  { value: "semua", label: "Semua lamaran menunggu" },
];

const keputusanMeta = {
  diterima: { label: "Diterima", tone: "success" },
  ditolak: { label: "Ditolak", tone: "danger" },
};

export function readKeputusan(keputusan, label) {
  if (!keputusan) {
    return { label: label || "Belum diputuskan", tone: "neutral" };
  }

  const meta = keputusanMeta[keputusan];

  if (meta) {
    return { label: label || meta.label, tone: meta.tone };
  }

  return { label: label || keputusan, tone: "neutral" };
}

export function readKesiapan(siap) {
  return siap
    ? { label: "Siap diputuskan", tone: "success" }
    : { label: "Belum siap", tone: "warning" };
}

export function daftarKurang(kurang) {
  if (!Array.isArray(kurang)) return [];

  return kurang.map((item) => String(item)).filter(Boolean);
}

export function toDateInput(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return local.toISOString().slice(0, 10);
}

export function defaultTerimaForm() {
  const mulai = new Date();
  const selesai = new Date(mulai);

  selesai.setMonth(selesai.getMonth() + 3);

  return {
    tanggal_mulai: toDateInput(mulai),
    tanggal_selesai: toDateInput(selesai),
    nama_penandatangan: "",
    jabatan_penandatangan: "",
    lokasi_surat: "",
    nama_pembimbing: "",
    kontak_pembimbing: "",
    catatan: "",
    catatan_surat: "",
  };
}
