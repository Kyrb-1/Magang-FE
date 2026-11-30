const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmailChange(values, currentEmail = "") {
  const errors = {};
  const email = (values.email ?? "").trim();
  const password = values.password ?? "";

  if (!email) {
    errors.email = "Email baru wajib diisi.";
  } else if (!emailPattern.test(email)) {
    errors.email = "Format email tidak valid.";
  } else if (currentEmail && email.toLowerCase() === currentEmail.toLowerCase()) {
    errors.email = "Email baru harus berbeda dari email saat ini.";
  }

  if (!password) {
    errors.password = "Password saat ini wajib diisi untuk konfirmasi.";
  }

  return errors;
}

export function validatePasswordChange(values) {
  const errors = {};
  const currentPassword = values.currentPassword ?? "";
  const newPassword = values.newPassword ?? "";
  const confirmPassword = values.confirmPassword ?? "";

  if (!currentPassword) {
    errors.currentPassword = "Kata sandi saat ini wajib diisi.";
  }

  if (!newPassword) {
    errors.newPassword = "Kata sandi baru wajib diisi.";
  } else if (newPassword.length < 8) {
    errors.newPassword = "Kata sandi baru minimal 8 karakter.";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Ulangi kata sandi baru Anda.";
  } else if (confirmPassword !== newPassword) {
    errors.confirmPassword = "Konfirmasi kata sandi baru tidak cocok.";
  }

  return errors;
}
