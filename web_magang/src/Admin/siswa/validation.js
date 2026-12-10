const REQUIRED_FIELDS = {
  nis: "NIS wajib diisi.",
  jurusan: "Jurusan wajib dipilih.",
};

export function validateSiswa(values) {
  const errors = {};

  Object.entries(REQUIRED_FIELDS).forEach(([field, message]) => {
    if (!String(values[field] ?? "").trim()) errors[field] = message;
  });

  if (values.password) {
    if (values.password.length < 8) {
      errors.password = "Kata sandi minimal 8 karakter.";
    } else if (values.password !== values.password_confirmation) {
      errors.password_confirmation = "Ulangi kata sandi belum sama.";
    }
  }

  return errors;
}
