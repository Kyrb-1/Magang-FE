import { isEmailValid, isPhoneValid, isUsernameValid } from "../../Auth/validation";

const REQUIRED_FIELDS = {
  nama_lengkap: "Nama lengkap wajib diisi.",
  nis: "NIS wajib diisi.",
  kelas: "Kelas wajib diisi.",
  jurusan: "Jurusan wajib diisi.",
  email: "Email wajib diisi.",
  username: "Username wajib diisi.",
};

export function validateSiswa(values) {
  const errors = {};

  Object.entries(REQUIRED_FIELDS).forEach(([field, message]) => {
    if (!String(values[field] ?? "").trim()) errors[field] = message;
  });

  if (values.email.trim() && !isEmailValid(values.email)) {
    errors.email = "Format email belum benar. Contoh: nama@kampus.ac.id.";
  }

  if (values.username.trim() && !isUsernameValid(values.username)) {
    errors.username = "Username 3–50 karakter tanpa spasi.";
  }

  if (values.no_telepon.trim() && !isPhoneValid(values.no_telepon)) {
    errors.no_telepon = "Nomor telepon tidak valid. Contoh: 081234567890.";
  }

  if (values.password) {
    if (values.password.length < 8) {
      errors.password = "Kata sandi minimal 8 karakter.";
    } else if (values.password !== values.password_confirmation) {
      errors.password_confirmation = "Ulangi kata sandi belum sama.";
    }
  }

  return errors;
}
