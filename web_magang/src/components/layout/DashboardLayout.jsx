import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import useSession from "../../hooks/useSession";
import { logoutAccount } from "../../Auth/api";
import Brand from "../../Landing/components/Brand";
import AccountMenu from "./AccountMenu";
import MobileDrawer from "./MobileDrawer";
import SidebarNavItem from "./SidebarNavItem";
import ThemeToggle from "./ThemeToggle";

export default function DashboardLayout({
  navItems,
  areaLabel,
  roleLabel,
  profilTo,
  fallbackName = "Pengguna",
  avatarUrl = "",
  children,
}) {
  const [navOpen, setNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const session = useSession();
  const { pathname } = useLocation();
  const name = session?.user?.name ?? fallbackName;

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logoutAccount();
    } finally {
      setLoggingOut(false);
    }
  };

  const isActive = (item) => (item.end ? pathname === item.to : pathname.startsWith(item.to));

  const navigation = (
    <nav className="flex flex-col gap-1.5" aria-label="Navigasi dasbor">
      {navItems.map((item) => (
        <SidebarNavItem
          key={item.label}
          to={item.to}
          icon={item.icon}
          label={item.label}
          active={item.to ? isActive(item) : false}
          disabled={!item.to}
          badge={item.to ? undefined : "Segera"}
          title={item.to ? undefined : `Menunggu endpoint ${item.endpoint}`}
        />
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-cream lg:pl-[264px]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col overflow-y-auto bg-forest px-4 py-6 lg:flex">
        <Brand to="/" tone="light" className="relative z-10 px-2" />

        <p className="relative z-10 mt-8 mb-2 px-3 text-[10.5px] font-bold tracking-[0.14em] text-emerald-100/40 uppercase">
          {areaLabel}
        </p>

        <div className="relative z-10">{navigation}</div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream/90 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Brand to="/" className="lg:hidden" compact />
            <p className="hidden truncate text-[11px] font-bold tracking-[0.14em] text-ink/45 uppercase lg:block">
              {areaLabel}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <AccountMenu
              name={name}
              roleLabel={roleLabel}
              profilTo={profilTo}
              avatarUrl={avatarUrl}
              loggingOut={loggingOut}
              onLogout={handleLogout}
            />
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              aria-label="Buka menu dasbor"
              aria-expanded={navOpen}
              className="grid size-10 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink transition duration-200 active:scale-95 lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer
        open={navOpen}
        onClose={() => setNavOpen(false)}
        label="Menu dasbor"
        closeLabel="Tutup menu dasbor"
      >
        <div className="relative z-10 flex items-center justify-between">
          <Brand to="/" tone="light" className="px-2" />
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            aria-label="Tutup menu dasbor"
            className="grid size-9 place-items-center rounded-full bg-white/10 text-cream transition hover:bg-white/20 active:scale-95"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <p className="relative z-10 mt-8 mb-2 px-3 text-[10.5px] font-bold tracking-[0.14em] text-emerald-100/40 uppercase">
          {areaLabel}
        </p>

        <div className="relative z-10" onClick={() => setNavOpen(false)}>
          {navigation}
        </div>
      </MobileDrawer>

      <main className="mx-auto w-full max-w-[1080px] px-5 py-8 sm:px-8 lg:py-12">{children}</main>
    </div>
  );
}
