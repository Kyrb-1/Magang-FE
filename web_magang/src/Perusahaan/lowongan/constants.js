export const tipeKerjaOptions = [
  { value: "onsite", label: "On-site" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Remote" },
];

export const tipeKerjaLabels = Object.fromEntries(
  tipeKerjaOptions.map((option) => [option.value, option.label]),
);

export const statusFilterOptions = [
  { value: "", label: "Semua status" },
  { value: "buka", label: "Dibuka" },
  { value: "tutup", label: "Ditutup" },
];

export const statusLabels = {
  buka: "Dibuka",
  tutup: "Ditutup",
};

export const statusPendaftaranLabels = {
  aktif: "Menerima pendaftar",
  ditutup: "Pendaftaran ditutup",
};

export const statusPendaftaranTones = {
  aktif: "success",
  ditutup: "neutral",
};

function toDateInput(date) {
  return date.toISOString().slice(0, 10);
}

export function defaultLowonganForm() {
  const today = new Date();
  const tutup = new Date(today);
  tutup.setDate(tutup.getDate() + 30);

  return {
    judul: "",
    bidang: "",
    deskripsi: "",
    persyaratan: "",
    kualifikasi: "",
    jurusan: "",
    lokasi: "",
    tipe_kerja: "onsite",
    durasi_bulan: "3",
    kuota: "1",
    benefit: "",
    tanggal_buka: toDateInput(today),
    tanggal_tutup: toDateInput(tutup),
  };
}

export function toLowonganForm(lowongan) {
  return {
    judul: lowongan?.judul ?? lowongan?.posisi ?? "",
    bidang: lowongan?.bidang ?? "",
    deskripsi: lowongan?.deskripsi ?? "",
    persyaratan: lowongan?.persyaratan ?? "",
    kualifikasi: lowongan?.kualifikasi ?? "",
    jurusan: lowongan?.jurusan ?? "",
    lokasi: lowongan?.lokasi ?? "",
    tipe_kerja: lowongan?.tipe_kerja ?? "onsite",
    durasi_bulan: String(lowongan?.durasi_bulan ?? "3"),
    kuota: String(lowongan?.kuota ?? "1"),
    benefit: lowongan?.benefit ?? "",
    tanggal_buka: lowongan?.tanggal_buka?.slice(0, 10) ?? "",
    tanggal_tutup: lowongan?.tanggal_tutup?.slice(0, 10) ?? "",
  };
}
