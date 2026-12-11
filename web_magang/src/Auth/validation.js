const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^(?:\+62|62|0)8[1-9][0-9]{7,11}$/;
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*[0-9]).{8,}$/;
const USERNAME_PATTERN = /^\S{3,50}$/;

export function normalizePhone(value) {
  return value.replace(/[\s().-]/g, "");
}

export function isEmailValid(value) {
  return EMAIL_PATTERN.test(value.trim());
}

export function isPhoneValid(value) {
  return PHONE_PATTERN.test(normalizePhone(value));
}

export function isPasswordValid(value) {
  return PASSWORD_PATTERN.test(value);
}

export function isUsernameValid(value) {
  return USERNAME_PATTERN.test(value.trim());
}

export function validateRegister(values) {
  const errors = {};

  if (values.role !== "perusahaan") {
    if (!values.name.trim()) {
      errors.name = "Nama lengkap wajib diisi.";
    } else if (values.name.trim().length < 3) {
      errors.name = "Nama minimal 3 karakter.";
    }
  }

  if (!values.email.trim()) {
    errors.email = "Email wajib diisi.";
  } else if (!isEmailValid(values.email)) {
    errors.email = "Format email belum benar. Contoh: nama@sekolah.id.";
  }

  if (!values.username.trim()) {
    errors.username = "Username wajib diisi.";
  } else if (!isUsernameValid(values.username)) {
    errors.username = "Username 3–50 karakter tanpa spasi.";
  }

  if (!values.phone.trim()) {
    errors.phone = "Nomor telepon wajib diisi.";
  } else if (!isPhoneValid(values.phone)) {
    errors.phone = "Nomor telepon tidak valid. Contoh: 081234567890.";
  }

  if (!values.role) {
    errors.role = "Pilih salah satu peran terlebih dahulu.";
  }

  if (values.role === "perusahaan") {
    if (!values.companyName.trim()) {
      errors.companyName = "Nama perusahaan wajib diisi.";
    }

    if (!values.industry.trim()) {
      errors.industry = "Bidang perusahaan wajib diisi.";
    }

    if (!values.address.trim()) {
      errors.address = "Alamat perusahaan wajib diisi.";
    }
  }

  if (!values.password) {
    errors.password = "Kata sandi wajib diisi.";
  } else if (values.password.length < 8) {
    errors.password = "Kata sandi minimal 8 karakter.";
  } else if (!isPasswordValid(values.password)) {
    errors.password = "Gunakan kombinasi huruf dan angka.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Ulangi kata sandi Anda.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Kata sandi belum sama.";
  }

  return errors;
}

export function validateLogin(values) {
  const errors = {};
  const identity = (values.identity ?? "").trim();

  if (!identity) {
    errors.identity = "Email atau username wajib diisi.";
  } else if (identity.includes("@")) {
    if (!isEmailValid(identity)) {
      errors.identity = "Format email belum benar. Contoh: nama@sekolah.id.";
    }
  } else if (!USERNAME_PATTERN.test(identity)) {
    errors.identity = "Username 3–50 karakter tanpa spasi.";
  }

  if (!values.password) {
    errors.password = "Kata sandi wajib diisi.";
  }

  return errors;
}

export function validateOtp(value) {
  const code = (value ?? "").trim();

  if (!code) {
    return { otpCode: "Kode OTP wajib diisi." };
  }

  if (!/^\d{6}$/.test(code)) {
    return { otpCode: "Kode OTP terdiri dari 6 digit angka." };
  }

  return {};
}

export function validateForgotPassword(values) {
  const errors = {};
  const email = (values.email ?? "").trim();

  if (!email) {
    errors.email = "Email wajib diisi.";
  } else if (!isEmailValid(email)) {
    errors.email = "Format email belum benar. Contoh: nama@sekolah.id.";
  }

  return errors;
}

export function validateResetPassword(values) {
  const errors = {};
  const code = (values.otpCode ?? "").trim();

  if (!code) {
    errors.otpCode = "Kode verifikasi wajib diisi.";
  } else if (!/^\d{6}$/.test(code)) {
    errors.otpCode = "Kode verifikasi terdiri dari 6 digit angka.";
  }

  if (!values.password) {
    errors.password = "Kata sandi baru wajib diisi.";
  } else if (values.password.length < 8) {
    errors.password = "Kata sandi baru minimal 8 karakter.";
  } else if (!isPasswordValid(values.password)) {
    errors.password = "Gunakan kombinasi huruf dan angka.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Ulangi kata sandi baru Anda.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Kata sandi baru belum sama.";
  }

  return errors;
}
