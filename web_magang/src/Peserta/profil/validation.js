import { fieldWajibProfil, labelDataSiswa, normalisasiTelepon } from "../../lib/profilSiswa";
import { genderOptions, jurusanOptions, KELAS_PESERTA } from "./constants";

const batasKarakter = {
  nama_lengkap: 255,
  nis: 30,
  tempat_lahir: 100,
  alamat: 500,
  asal_sekolah: 150,
  jurusan: 100,
};

const daftarGender = genderOptions.map((option) => option.value).filter(Boolean);
const daftarJurusan = jurusanOptions.map((option) => option.value).filter(Boolean);

export function validateProfil(values) {
  const errors = {};

  fieldWajibProfil.forEach((kunci) => {
    if (!String(values[kunci] ?? "").trim()) {
      errors[kunci] = `${labelDataSiswa[kunci]} wajib diisi.`;
    }
  });

  if (!errors.nisn && !/^\d{10}$/.test(String(values.nisn))) {
    errors.nisn = "NISN harus terdiri dari 10 angka.";
  }

  if (values.no_telepon && !/^08[1-9][0-9]{7,11}$/.test(normalisasiTelepon(values.no_telepon))) {
    errors.no_telepon = "Format nomor telepon tidak valid. Contoh: 081234567890.";
  }

  if (values.tanggal_lahir) {
    const tanggal = new Date(`${values.tanggal_lahir}T00:00:00`);
    const hariIni = new Date();
    hariIni.setHours(0, 0, 0, 0);

    if (Number.isNaN(tanggal.getTime()) || tanggal >= hariIni) {
      errors.tanggal_lahir = "Tanggal lahir harus sebelum hari ini.";
    }
  }

  if (values.tahun_ajaran) {
    const cocok = values.tahun_ajaran.match(/^(\d{4})\/(\d{4})$/);

    if (!cocok) {
      errors.tahun_ajaran = "Format tahun ajaran tidak valid. Contoh: 2026/2027.";
    } else if (Number(cocok[2]) <= Number(cocok[1])) {
      errors.tahun_ajaran =
        "Tahun ajaran akhir harus setelah tahun ajaran awal. Contoh: 2026/2027.";
    }
  }

  if (values.jenis_kelamin && !daftarGender.includes(values.jenis_kelamin)) {
    errors.jenis_kelamin = "Jenis kelamin harus Laki-laki atau Perempuan.";
  }

  if (values.kelas && values.kelas !== KELAS_PESERTA) {
    errors.kelas = "Kelas harus XII.";
  }

  if (values.jurusan && !daftarJurusan.includes(String(values.jurusan).toUpperCase())) {
    errors.jurusan = "Jurusan harus salah satu dari PPLG, DKV, BC, atau TKJT.";
  }

  Object.entries(batasKarakter).forEach(([kunci, batas]) => {
    if (!errors[kunci] && String(values[kunci] ?? "").trim().length > batas) {
      errors[kunci] = `${labelDataSiswa[kunci]} maksimal ${batas} karakter.`;
    }
  });

  return errors;
}
