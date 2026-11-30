import { tipeKerjaOptions } from "./constants";

const tipeKerjaValid = new Set(tipeKerjaOptions.map((option) => option.value));

export function validateLowongan(values) {
  const errors = {};
  const judul = (values.judul ?? "").trim();
  const bidang = (values.bidang ?? "").trim();
  const deskripsi = (values.deskripsi ?? "").trim();
  const persyaratan = (values.persyaratan ?? "").trim();
  const jurusan = (values.jurusan ?? "").trim();
  const lokasi = (values.lokasi ?? "").trim();

  if (!judul) errors.judul = "Nama posisi wajib diisi.";
  else if (judul.length > 150) errors.judul = "Nama posisi maksimal 150 karakter.";

  if (!bidang) errors.bidang = "Bidang wajib diisi.";
  else if (bidang.length > 100) errors.bidang = "Bidang maksimal 100 karakter.";

  if (!deskripsi) errors.deskripsi = "Deskripsi pekerjaan wajib diisi.";
  if (!persyaratan) errors.persyaratan = "Persyaratan wajib diisi.";

  if (!jurusan) errors.jurusan = "Jurusan wajib diisi.";
  else if (jurusan.length > 255) errors.jurusan = "Jurusan maksimal 255 karakter.";

  if (!lokasi) errors.lokasi = "Lokasi magang wajib diisi.";
  else if (lokasi.length > 255) errors.lokasi = "Lokasi maksimal 255 karakter.";

  if (!tipeKerjaValid.has(values.tipe_kerja)) {
    errors.tipe_kerja = "Tipe kerja wajib dipilih.";
  }

  const durasi = Number(values.durasi_bulan);

  if (!Number.isInteger(durasi) || durasi < 1 || durasi > 24) {
    errors.durasi_bulan = "Durasi harus 1 sampai 24 bulan.";
  }

  const kuota = Number(values.kuota);

  if (!Number.isInteger(kuota) || kuota < 1 || kuota > 1000) {
    errors.kuota = "Kuota harus 1 sampai 1000 orang.";
  }

  if (!values.tanggal_buka) {
    errors.tanggal_buka = "Tanggal buka wajib diisi.";
  }

  if (!values.tanggal_tutup) {
    errors.tanggal_tutup = "Tanggal tutup wajib diisi.";
  } else if (values.tanggal_buka && values.tanggal_tutup <= values.tanggal_buka) {
    errors.tanggal_tutup = "Tanggal tutup harus setelah tanggal buka.";
  }

  return errors;
}

export function buildLowonganPayload(values) {
  return {
    judul: values.judul.trim(),
    bidang: values.bidang.trim(),
    deskripsi: values.deskripsi.trim(),
    persyaratan: values.persyaratan.trim(),
    kualifikasi: values.kualifikasi.trim() || null,
    jurusan: values.jurusan.trim(),
    lokasi: values.lokasi.trim(),
    tipe_kerja: values.tipe_kerja,
    durasi_bulan: Number(values.durasi_bulan),
    kuota: Number(values.kuota),
    benefit: values.benefit.trim() || null,
    tanggal_buka: values.tanggal_buka,
    tanggal_tutup: values.tanggal_tutup,
  };
}
