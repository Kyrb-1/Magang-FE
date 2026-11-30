import { Briefcase, ClipboardList, GraduationCap, LayoutDashboard, UserRound } from "lucide-react";

export const roleLabels = {
  admin: "Administrator",
  pembimbing: "Pembimbing",
  peserta: "Pelamar magang",
};

export const adminNavItems = [
  {
    label: "Dashboard",
    to: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Siswa",
    to: "/admin/siswa",
    icon: GraduationCap,
  },
  {
    label: "Lowongan",
    to: "/admin/lowongan",
    icon: Briefcase,
  },
  {
    label: "Pendaftaran",
    to: "/admin/pendaftaran",
    icon: ClipboardList,
  },
  {
    label: "Profil",
    to: "/admin/profil",
    icon: UserRound,
  },
];
