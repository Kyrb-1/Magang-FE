import { FileCheck2, FileText, FolderArchive } from "lucide-react";

export const riwayatStatusOptions = [
  { value: "", label: "Semua status" },
  { value: "menunggu", label: "Menunggu verifikasi" },
  { value: "diproses", label: "Diproses" },
  { value: "diterima", label: "Diterima" },
  { value: "ditolak", label: "Ditolak" },
  { value: "dibatalkan", label: "Dibatalkan" },
];

export const riwayatStatusTones = {
  menunggu: "warning",
  diproses: "info",
  diterima: "success",
  ditolak: "danger",
  dibatalkan: "neutral",
};

export const riwayatStatusLabel = {
  menunggu: "Menunggu verifikasi",
  diproses: "Diproses",
  diterima: "Diterima",
  ditolak: "Ditolak",
  dibatalkan: "Dibatalkan",
};

const bawaan = {
  cv: { wajib: true, format: "pdf", maks_mb: 2 },
  surat_pengantar: { wajib: false, format: "pdf, jpg, jpeg, png", maks_mb: 2 },
  dokumen_pendukung: { wajib: false, format: "pdf, jpg, jpeg, png", maks_mb: 5 },
};

const metadata = {
  cv: {
    label: "CV",
    description: "Riwayat pendidikan, pengalaman, dan keahlian dalam satu berkas.",
    icon: FileText,
  },
  surat_pengantar: {
    label: "Surat pengantar",
    description: "Surat pengantar dari sekolah untuk perusahaan tujuan.",
    icon: FileCheck2,
  },
  dokumen_pendukung: {
    label: "Dokumen pendukung",
    description: "Sertifikat, portofolio, atau berkas tambahan yang mendukung lamaran.",
    icon: FolderArchive,
  },
};

const mime = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

export const urutanDokumen = ["cv", "surat_pengantar", "dokumen_pendukung"];

export function bacaPersyaratan(persyaratan) {
  return urutanDokumen.map((key) => {
    const aturan = persyaratan?.[key] ?? bawaan[key];
    const formatBackend = bawaan[key].format
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
    const formatLowongan = String(aturan.format ?? bawaan[key].format)
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter((value) => formatBackend.includes(value));
    const ekstensi = formatLowongan.length > 0 ? formatLowongan : formatBackend;
    const maksMb = Number(aturan.maks_mb);
    const batasMb =
      Number.isFinite(maksMb) && maksMb > 0
        ? Math.min(maksMb, bawaan[key].maks_mb)
        : bawaan[key].maks_mb;

    return {
      key,
      ...metadata[key],
      wajib: Boolean(aturan.wajib),
      ekstensi,
      maksMb: batasMb,
      accept: ekstensi.flatMap((ext) => [`.${ext}`, mime[ext]].filter(Boolean)).join(","),
      formatLabel: ekstensi.map((ext) => ext.toUpperCase()).join(", "),
    };
  });
}

export function validasiDokumen(item, file) {
  const ekstensi = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (!item.ekstensi.includes(ekstensi)) {
    return `Format berkas harus ${item.formatLabel}.`;
  }

  if (file.size > item.maksMb * 1024 * 1024) {
    return `Ukuran berkas maksimal ${item.maksMb} MB.`;
  }

  return "";
}
