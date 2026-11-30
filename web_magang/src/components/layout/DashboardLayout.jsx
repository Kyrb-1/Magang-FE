import { useState } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import useSession from "../../hooks/useSession";
import { logoutAccount } from "../../Auth/api";
import Brand from "../../Landing/components/Brand";
import PhotoPreviewDialog from "../ui/PhotoPreviewDialog";

function NavItem({ item, active }) {
  const Icon = item.icon;

  if (!item.to) {
    return (
      <span
        aria-disabled="true"
        title={`Menunggu endpoint ${item.endpoint}`}
        className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-emerald-100/35"
      >
        <Icon className="size-[17px]" aria-hidden="true" />
        {item.label}
        <span className="ml-auto rounded-full bg-emerald-100/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-emerald-100/50 uppercase">
          Segera
        </span>
      </span>
    );
  }

  return (
    <Link
      to={item.to}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
        active
          ? "border-l-2 border-sprout bg-white/10 text-white"
          : "text-emerald-50/75 hover:bg-white/5 hover:text-white"
      }`}
    >
      <Icon className="size-[17px]" aria-hidden="true" />
      {item.label}
    </Link>
  );
}

export default function DashboardLayout({
  navItems,
  areaLabel,
  roleLabel,
  fallbackName = "Pengguna",
  avatarUrl = "",
  children,
}) {
  const [navOpen, setNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState("");
  const [avatarPreviewOpen, setAvatarPreviewOpen] = useState(false);
  const session = useSession();
  const { pathname } = useLocation();
  const name = session?.user?.name ?? fallbackName;
  const initial = name.charAt(0).toUpperCase();
  const showAvatar = avatarUrl && failedAvatarUrl !== avatarUrl;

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
    <nav className="flex flex-col gap-1" aria-label="Navigasi dasbor">
      {navItems.map((item) => (
        <NavItem key={item.label} item={item} active={item.to ? isActive(item) : false} />
      ))}
    </nav>
  );

  const sidebarFooter = (
    <div className="mt-auto space-y-3">
      <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-leaf text-[12px] font-bold text-white">
            {showAvatar ? (
              <button
                type="button"
                onClick={() => setAvatarPreviewOpen(true)}
                aria-label="Perbesar foto profil perusahaan"
                className="size-full cursor-zoom-in"
              >
                <img
                  src={avatarUrl}
                  alt=""
                  className="size-full object-cover"
                  onError={() => setFailedAvatarUrl(avatarUrl)}
                />
              </button>
            ) : (
              initial
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-cream">{name}</p>
            <p className="truncate text-[11px] text-emerald-100/55">{roleLabel}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-[12px] font-bold text-cream transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          {loggingOut ? "Keluar..." : "Keluar"}
        </button>

        <p className="mt-2 text-center text-[9.5px] font-semibold tracking-wide text-emerald-100/35">
          Build {__BUILD_STAMP__}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream lg:pl-[264px]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col overflow-y-auto bg-forest px-4 py-6 lg:flex">
        <Brand to="/" tone="light" className="relative z-10 px-2" />

        <p className="relative z-10 mt-8 mb-2 px-3 text-[10.5px] font-bold tracking-[0.14em] text-emerald-100/40 uppercase">
          {areaLabel}
        </p>

        <div className="relative z-10">{navigation}</div>

        <div className="relative z-10 mt-auto pt-6">{sidebarFooter}</div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-5">
          <Brand to="/" />
          <button
            type="button"
            onClick={() => setNavOpen(true)}
            aria-label="Buka menu dasbor"
            className="grid size-10 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {navOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu dasbor"
            onClick={() => setNavOpen(false)}
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 left-0 flex w-[280px] flex-col overflow-y-auto bg-forest px-4 py-6">
            <div className="relative z-10 flex items-center justify-between">
              <Brand to="/" tone="light" className="px-2" />
              <button
                type="button"
                onClick={() => setNavOpen(false)}
                aria-label="Tutup menu dasbor"
                className="grid size-9 place-items-center rounded-full bg-white/10 text-cream"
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

            <div className="relative z-10 mt-auto pt-6">{sidebarFooter}</div>
          </div>
        </div>
      )}

      {avatarPreviewOpen && showAvatar && (
        <PhotoPreviewDialog
          src={avatarUrl}
          onClose={() => setAvatarPreviewOpen(false)}
        />
      )}

      <main className="mx-auto w-full max-w-[1080px] px-5 py-8 sm:px-8 lg:py-12">{children}</main>
    </div>
  );
}
