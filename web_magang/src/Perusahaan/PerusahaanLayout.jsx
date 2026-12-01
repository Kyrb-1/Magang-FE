import { useEffect } from "react";
import DashboardLayout from "../components/layout/DashboardLayout";
import useApiResource from "../hooks/useApiResource";
import useSession from "../hooks/useSession";
import { updateSessionUser } from "../lib/session";
import { resolveStorageUrl } from "../lib/storage";
import { getProfilPerusahaan, resolveLogoUrl } from "./api";
import { perusahaanNavItems } from "./data";

const fetchProfil = () => getProfilPerusahaan();

export default function PerusahaanLayout({ children }) {
  const session = useSession();
  const { data: profil } = useApiResource(fetchProfil, { key: "perusahaan:profil" });
  const profileLogoUrl = resolveLogoUrl(profil);
  const sessionLogo = session?.user?.logo_url;
  const avatarUrl =
    profileLogoUrl ??
    (sessionLogo?.startsWith("data:image/") ? sessionLogo : resolveStorageUrl(sessionLogo));

  useEffect(() => {
    if (profileLogoUrl && sessionLogo !== profileLogoUrl) {
      updateSessionUser({ logo_url: profileLogoUrl });
    }
  }, [profileLogoUrl, sessionLogo]);

  return (
    <DashboardLayout
      navItems={perusahaanNavItems}
      areaLabel="Dasbor perusahaan"
      roleLabel="Perusahaan"
      profilTo="/perusahaan/profil"
      fallbackName="Perusahaan"
      avatarUrl={avatarUrl}
    >
      {children}
    </DashboardLayout>
  );
}
