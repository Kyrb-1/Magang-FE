export const roleOptions = [
  {
    value: "peserta",
    label: "Pelamar magang",
    description: "Siswa sekolah atau pencari tempat magang",
  },
  {
    value: "pembimbing",
    label: "Pemberi lowongan",
    description: "Perusahaan, tim rekrutmen, atau pembimbing",
  },
];

export const authPanels = {
  register: {
    title: "Satu akun untuk memulai perjalanan magang Anda.",
    description:
      "Bergabung bersama 4.800+ siswa sekolah dan 1.200+ perusahaan yang telah memakai RuangMagang.",
    benefits: [
      "Lamaran terkirim langsung kepada perekrut yang membuka lowongan.",
      "Status setiap lamaran dipantau dari satu dasbor.",
      "Pendampingan mentor selama program magang berlangsung.",
    ],
  },
  login: {
    title: "Lanjutkan proses magang yang telah Anda mulai.",
    description:
      "Masuk untuk melihat status lamaran, jadwal wawancara, dan pesan dari perekrut.",
    benefits: [
      "Pantau tahapan seleksi secara real-time.",
      "Kelola berkas dan portofolio dalam satu tempat.",
      "Terhubung kembali dengan mentor dan tim perekrut Anda.",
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
