import { FileText, FolderArchive } from "lucide-react";

export const jenisDokumen = [
  {
    jenis: "cv",
    label: "CV",
    description: "Riwayat pendidikan, pengalaman, dan keahlian dalam satu berkas.",
    accept: ".pdf,application/pdf",
    ekstensi: ["pdf"],
    tipe: "PDF",
    maxKb: 2048,
    icon: FileText,
  },
  {
    jenis: "portofolio",
    label: "Portofolio",
    description: "Kumpulan karya atau proyek yang mendukung lamaran magang.",
    accept: ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png",
    ekstensi: ["pdf", "jpg", "jpeg", "png"],
    tipe: "PDF, JPG, JPEG, atau PNG",
    maxKb: 5120,
    icon: FolderArchive,
  },
];

export function cariJenis(jenis) {
  return jenisDokumen.find((item) => item.jenis === jenis) ?? null;
}

export function validasiBerkas(item, file) {
  const ekstensi = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (!item.ekstensi.includes(ekstensi)) {
    return `Format berkas harus ${item.tipe}.`;
  }

  if (file.size > item.maxKb * 1024) {
    return `Ukuran berkas maksimal ${Math.round(item.maxKb / 1024)} MB.`;
  }

  return "";
}
