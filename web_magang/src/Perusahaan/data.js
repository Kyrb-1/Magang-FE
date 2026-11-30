import {
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
} from "lucide-react";

export const perusahaanNavItems = [
  {
    label: "Dashboard",
    to: "/perusahaan",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Lowongan",
    to: "/perusahaan/lowongan",
    icon: Briefcase,
  },
  {
    label: "Pendaftaran",
    to: "/perusahaan/pendaftaran",
    icon: ClipboardList,
  },
  {
    label: "Verifikasi",
    to: "/perusahaan/verifikasi",
    icon: FileCheck2,
  },
  {
    label: "Konfirmasi",
    to: "/perusahaan/konfirmasi",
    icon: CheckCircle2,
  },
  {
    label: "Profil",
    to: "/perusahaan/profil",
    icon: Building2,
  },
];
