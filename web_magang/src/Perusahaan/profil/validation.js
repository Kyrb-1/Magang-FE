const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const teleponPattern = /^[0-9+\-()\s]{6,20}$/;
const websitePattern = /^https?:\/\/[^\s]+$/i;

const batasKarakter = {
  nama: 150,
  bidang: 100,
  alamat: 500,
  no_telepon: 20,
  website: 255,
  deskripsi: 2000,
};

export function toProfilForm(profil) {
  return {
    nama: profil?.nama ?? "",
    bidang: profil?.bidang ?? "",
    alamat: profil?.alamat ?? "",
    no_telepon: profil?.no_telepon ?? "",
    website: profil?.website ?? "",
    deskripsi: profil?.deskripsi ?? "",
  };
}

export function buildProfilPayload(values) {
  return {
    nama: values.nama.trim(),
    bidang: values.bidang.trim(),
    alamat: values.alamat.trim(),
    no_telepon: values.no_telepon.trim(),
    website: values.website.trim() || null,
    deskripsi: values.deskripsi.trim(),
  };
}

export function validateProfil(values) {
  const errors = {};
  const nama = (values.nama ?? "").trim();
  const bidang = (values.bidang ?? "").trim();
  const alamat = (values.alamat ?? "").trim();
  const telepon = (values.no_telepon ?? "").trim();
  const website = (values.website ?? "").trim();
  const deskripsi = (values.deskripsi ?? "").trim();

  if (!nama) {
    errors.nama = "Nama perusahaan wajib diisi.";
  } else if (nama.length > batasKarakter.nama) {
    errors.nama = `Nama perusahaan maksimal ${batasKarakter.nama} karakter.`;
  }

  if (!bidang) {
    errors.bidang = "Bidang wajib diisi.";
  } else if (bidang.length > batasKarakter.bidang) {
    errors.bidang = `Bidang maksimal ${batasKarakter.bidang} karakter.`;
  }

  if (alamat.length > batasKarakter.alamat) {
    errors.alamat = `Alamat maksimal ${batasKarakter.alamat} karakter.`;
  }

  if (telepon && !teleponPattern.test(telepon)) {
    errors.no_telepon = "Nomor telepon hanya boleh berisi angka, spasi, +, -, dan tanda kurung.";
  }

  if (website && !websitePattern.test(website)) {
    errors.website = "Website harus diawali http:// atau https://.";
  } else if (website.length > batasKarakter.website) {
    errors.website = `Website maksimal ${batasKarakter.website} karakter.`;
  }

  if (deskripsi.length > batasKarakter.deskripsi) {
    errors.deskripsi = `Deskripsi maksimal ${batasKarakter.deskripsi} karakter.`;
  }

  return errors;
}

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
