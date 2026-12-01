import { useEffect, useState } from "react";
import { Bell, Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import useApiResource from "../hooks/useApiResource";
import useSession from "../hooks/useSession";
import { logoutAccount } from "../Auth/api";
import Brand from "../Landing/components/Brand";
import AccountMenu from "../components/layout/AccountMenu";
import MobileDrawer from "../components/layout/MobileDrawer";
import SidebarNavItem from "../components/layout/SidebarNavItem";
import ThemeToggle from "../components/layout/ThemeToggle";
import { updateSessionUser } from "../lib/session";
import { resolveStorageUrl } from "../lib/storage";
import { getProfilPeserta, resolveFotoProfil } from "./profil/api";
import { bacaDraftFoto } from "./profil/storage";
import { pesertaNavItems } from "./data";

const fetchProfil = () => getProfilPeserta();

function SidebarNavigation({ onNavigate }) {
  const { pathname } = useLocation();

  return (
    <nav className="flex flex-col gap-1.5" aria-label="Navigasi siswa">
      {pesertaNavItems.map((item) => (
        <SidebarNavItem
          key={item.label}
          to={item.to}
          icon={item.icon}
          label={item.label}
          active={item.end ? pathname === item.to : pathname.startsWith(item.to)}
          onClick={onNavigate}
        />
      ))}
    </nav>
  );
}

const SIDEBAR_GRADIENT =
  "bg-gradient-to-br from-emerald-950/92 via-emerald-900/95 to-emerald-800/95 backdrop-blur-xl border-r border-white/5";

export default function PesertaLayout({ children }) {
  const [navOpen, setNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const session = useSession();
  const { data: profil } = useApiResource(fetchProfil, { key: "peserta:profil" });
  const name = session?.user?.name ?? "Siswa";
  const profilePhotoUrl = resolveFotoProfil(profil);
  const sessionPhoto = session?.user?.foto_url;
  const photoUrl =
    profilePhotoUrl ??
    (sessionPhoto?.startsWith("data:image/") ? sessionPhoto : resolveStorageUrl(sessionPhoto)) ??
    bacaDraftFoto(session);

  useEffect(() => {
    if (profilePhotoUrl && sessionPhoto !== profilePhotoUrl) {
      updateSessionUser({ foto_url: profilePhotoUrl });
    }
  }, [profilePhotoUrl, sessionPhoto]);

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logoutAccount();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream lg:pl-[264px]">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col overflow-y-auto px-4 py-6 text-white lg:flex ${SIDEBAR_GRADIENT}`}>
        <Brand to="/siswa" tone="light" />
        <div className="mt-10">
          <SidebarNavigation />
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-ink/5 bg-cream/90 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Brand to="/siswa" className="lg:hidden" compact />
            <p className="hidden truncate text-[11px] font-bold tracking-[0.14em] text-ink/45 uppercase lg:block">
              Dasbor siswa
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/siswa/notifikasi"
              aria-label="Buka notifikasi"
              className="inline-flex size-10 items-center justify-center rounded-full border border-ink/10 bg-white/70 text-ink"
            >
              <Bell className="size-5" aria-hidden="true" />
            </Link>
            <ThemeToggle />
            <AccountMenu
              name={name}
              roleLabel="Siswa"
              profilTo="/siswa/profil"
              avatarUrl={photoUrl}
              loggingOut={loggingOut}
              onLogout={handleLogout}
            />
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              aria-label="Buka menu siswa"
              aria-expanded={navOpen}
              className="inline-flex size-10 items-center justify-center rounded-full border border-ink/10 bg-white/70 text-ink transition duration-200 active:scale-95 lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer
        open={navOpen}
        onClose={() => setNavOpen(false)}
        label="Menu siswa"
        closeLabel="Tutup menu siswa"
        panelClassName={SIDEBAR_GRADIENT}
      >
        <div className="flex items-center justify-between">
          <Brand to="/siswa" tone="light" />
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            aria-label="Tutup menu siswa"
            className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-10">
          <SidebarNavigation onNavigate={() => setNavOpen(false)} />
        </div>
      </MobileDrawer>

      <main className="mx-auto w-full max-w-[1080px] px-5 py-8 sm:px-8 lg:py-12">{children}</main>
    </div>
  );
}
