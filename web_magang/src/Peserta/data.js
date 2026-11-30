import { Bell, Briefcase, FileText, History, LayoutDashboard, UserRound } from "lucide-react";

export const pesertaNavItems = [
  {
    label: "Dashboard",
    to: "/siswa",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Lowongan",
    to: "/siswa/lowongan",
    icon: Briefcase,
  },
  {
    label: "Dokumen",
    to: "/siswa/dokumen",
    icon: FileText,
  },
  {
    label: "Profil",
    to: "/siswa/profil",
    icon: UserRound,
  },
  {
    label: "Riwayat lamaran",
    to: "/siswa/lamaran",
    icon: History,
  },
  {
    label: "Notifikasi",
    to: "/siswa/notifikasi",
    icon: Bell,
  },
];
