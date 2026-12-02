export const navLinks = [
  { label: "Lowongan", href: "#lowongan" },
  { label: "Cara kerja", href: "#cara-kerja" },
  { label: "Kenapa kami", href: "#kenapa" },
];

export const stats = [
  { value: "1.200+", label: "perusahaan mitra aktif" },
  { value: "4.800+", label: "siswa sekolah telah bergabung" },
  { value: "92%", label: "menerima panggilan wawancara" },
  { value: "4,9/5", label: "rating dari siswa sekolah" },
];

export const heroAvatars = [
  { initials: "DP", tone: "from-emerald-500 to-teal-500" },
  { initials: "RN", tone: "from-lime-500 to-emerald-500" },
  { initials: "AS", tone: "from-teal-500 to-emerald-700" },
  { initials: "+2k", tone: "from-forest to-emerald-800" },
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
    title: "Buat profil dalam 7 menit",
    description:
      "Isi keterampilan, portofolio, dan preferensi Anda. CV tersusun otomatis dan dapat digunakan untuk melamar ke berbagai perusahaan.",
    note: "tanpa unggah berkas",
  },
  {
    number: "02",
    title: "Pilih yang paling sesuai",
    description:
      "Saring berdasarkan bidang, lokasi, dan uang saku. Lamaran langsung diteruskan kepada perekrut yang membuka lowongan.",
    note: "240+ lowongan aktif",
  },
  {
    number: "03",
    title: "Mulai dan bertumbuh",
    description:
      "Dapatkan mentor, proyek nyata, dan sertifikat yang telah diakui lebih dari 1.200 perusahaan mitra kami.",
    note: "pendampingan sampai selesai",
  },
];

export const projectHighlights = [
  "Perencanaan sprint bersama tim",
  "Code review setiap Jumat",
  "Demo day di akhir magang",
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
