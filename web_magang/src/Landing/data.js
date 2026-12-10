export const navLinks = [
  { label: "Kenapa kami", href: "#kenapa" },
  { label: "Lowongan", href: "#lowongan" },
  { label: "Cara kerja", href: "#cara-kerja" },
];

export const landingHighlights = [
  {
    title: "Cari peluang yang sesuai",
    description: "Saring lowongan berdasarkan bidang, lokasi, dan sistem kerja.",
  },
  {
    title: "Kelola profilmu",
    description: "Simpan informasi diri dan dokumen dalam satu akun.",
  },
  {
    title: "Periksa detail lowongan",
    description: "Pelajari persyaratan yang tersedia sebelum mengajukan lamaran.",
  },
  {
    title: "Pantau proses lamaran",
    description: "Lihat status dan riwayat pengajuan melalui akunmu.",
  },
];

export const jobs = [
  {
    id: 1,
    role: "Frontend Engineer Intern",
    company: "Nusantara Digital",
    initial: "N",
    location: "Jakarta · Hybrid",
    pay: "Rp 2,5–3,5 jt",
    tags: ["React", "Tailwind", "3 bulan"],
    category: "Teknologi",
    close: "3 hari lagi",
    tone: "from-emerald-500 to-teal-600",
  },
  {
    id: 2,
    role: "UI/UX Design Intern",
    company: "Sagara Studio",
    initial: "S",
    location: "Bandung · Remote",
    pay: "Rp 2–3 jt",
    tags: ["Figma", "Design System"],
    category: "Desain",
    close: "Tersisa 8 slot",
    tone: "from-lime-500 to-emerald-600",
  },
  {
    id: 3,
    role: "Data Analyst Intern",
    company: "Nadi Labs",
    initial: "N",
    location: "Jakarta · On-site",
    pay: "Rp 3–4 jt",
    tags: ["SQL", "Python", "6 bulan"],
    category: "Data",
    close: "5 hari lagi",
    tone: "from-teal-600 to-cyan-700",
  },
  {
    id: 4,
    role: "Social Media Intern",
    company: "Kopi Rimba",
    initial: "K",
    location: "Yogyakarta · Hybrid",
    pay: "Rp 1,5–2 jt",
    tags: ["Content", "Copywriting"],
    category: "Pemasaran",
    close: "Baru dibuka",
    tone: "from-amber-500 to-orange-600",
  },
  {
    id: 5,
    role: "Backend Engineer Intern",
    company: "Arunika Cloud",
    initial: "A",
    location: "Remote · Full remote",
    pay: "Rp 3–4,5 jt",
    tags: ["Go", "PostgreSQL"],
    category: "Teknologi",
    close: "2 hari lagi",
    tone: "from-green-600 to-emerald-800",
  },
  {
    id: 6,
    role: "Product Marketing Intern",
    company: "Lentera",
    initial: "L",
    location: "Surabaya · Hybrid",
    pay: "Rp 2–2,5 jt",
    tags: ["Riset", "Go-to-market"],
    category: "Pemasaran",
    close: "7 hari lagi",
    tone: "from-lime-400 to-green-600",
  },
];

export const featuredJob = jobs.find((job) => job.id === 1);

export const jobCategories = ["Semua", "Teknologi", "Desain", "Data", "Pemasaran"];

export const steps = [
  {
    number: "01",
    title: "Lengkapi profil",
    description:
      "Masukkan informasi diri, minat, dan keterampilan untuk mendukung proses lamaran.",
    note: "Profil & preferensi",
  },
  {
    number: "02",
    title: "Pilih yang paling sesuai",
    description:
      "Bandingkan bidang, lokasi, sistem kerja, dan persyaratan pada lowongan yang tersedia.",
    note: "Bandingkan detail",
  },
  {
    number: "03",
    title: "Ajukan dan pantau lamaran",
    description:
      "Kirim lamaran melalui platform dan pantau statusnya dari riwayat akunmu.",
    note: "Status lamaran",
  },
];

export const searchHighlights = [
  "Bidang dan lokasi",
  "Sistem kerja",
  "Durasi magang",
];

export const profileHighlights = [
  "Informasi diri",
  "Pendidikan dan keterampilan",
  "Dokumen pendukung",
];

export const jobDetails = [
  "Persyaratan dan tanggung jawab",
  "Durasi serta sistem kerja",
  "Uang saku bila dicantumkan",
];

export const workModes = ["Remote", "Hybrid", "On-site"];

export const footerLinks = [
  {
    title: "Untuk siswa sekolah",
    links: ["Cari lowongan", "Karier & CV", "Persiapan wawancara"],
  },
  {
    title: "Untuk perusahaan",
    links: ["Pasang lowongan", "Cari kandidat", "Panduan magang", "Harga"],
  },
  {
    title: "Lainnya",
    links: ["Tentang kami", "Blog", "Pusat bantuan", "Kontak"],
  },
];
