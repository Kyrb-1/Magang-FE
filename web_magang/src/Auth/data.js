export const roleOptions = [
  {
    value: "peserta",
    label: "Pelamar magang",
    description: "Siswa sekolah atau pencari tempat magang",
  },
  {
    value: "perusahaan",
    label: "Perusahaan / pemberi lowongan",
    description: "Perusahaan atau tim rekrutmen yang membuka lowongan",
  },
];

export const authPanels = {
  register: {
    title: "Satu akun untuk memulai perjalanan magang Anda.",
    benefits: [
      "Cari lowongan sesuai bidang, lokasi, dan sistem kerja.",
      "Ajukan lamaran dan pantau statusnya melalui akun Anda.",
      "Kelola profil dan dokumen pendukung dalam satu tempat.",
    ],
  },
  login: {
    title: "Lanjutkan proses magang yang telah Anda mulai.",
    benefits: [
      "Lihat status dan riwayat lamaran Anda.",
      "Kelola profil dan dokumen pendukung.",
      "Cari lowongan sesuai bidang dan preferensi Anda.",
    ],
  },
  lupaSandi: {
    title: "Kembalikan akses akun Anda dengan aman.",
    description:
      "Masukkan email terdaftar. Kami akan mengirim kode verifikasi untuk membuat kata sandi baru.",
    benefits: [
      "Kode verifikasi hanya berlaku untuk akun Anda.",
      "Kata sandi baru langsung aktif setelah diverifikasi.",
      "Berlaku untuk akun peserta, perusahaan, dan admin.",
    ],
  },
};
