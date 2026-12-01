import useSession from "../hooks/useSession";
import DashboardLayout from "../components/layout/DashboardLayout";
import { adminNavItems, roleLabels } from "./data";

export default function AdminLayout({ children }) {
  const session = useSession();
  const role = session?.user?.role;
  const roleLabel = roleLabels[role] ?? "Pengguna";

  return (
    <DashboardLayout
      navItems={adminNavItems}
      areaLabel="Dasbor admin"
      roleLabel={roleLabel}
      profilTo="/admin/profil"
      fallbackName="Administrator"
    >
      {children}
    </DashboardLayout>
  );
}
