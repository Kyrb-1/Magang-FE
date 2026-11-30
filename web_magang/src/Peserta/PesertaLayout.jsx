import { useEffect, useState } from "react";
import { Bell, LogOut, Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import useApiResource from "../hooks/useApiResource";
import useSession from "../hooks/useSession";
import { logoutAccount } from "../Auth/api";
import Brand from "../Landing/components/Brand";
import PhotoPreviewDialog from "../components/ui/PhotoPreviewDialog";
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
      {pesertaNavItems.map((item) => {
        const Icon = item.icon;
        const active = item.end ? pathname === item.to : pathname.startsWith(item.to);

        return (
          <Link
            key={item.label}
            to={item.to}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-bold transition ${
              active
                ? "bg-white/15 text-white ring-1 ring-white/15"
                : "text-emerald-100/80 hover:bg-white/8 hover:text-white"
            }`}
          >
            <Icon className={`size-[17px] ${active ? "text-white" : "text-emerald-300"}`} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter({ name, initial, photoUrl, loggingOut, onLogout }) {
  const [failedPhotoUrl, setFailedPhotoUrl] = useState("");
  const [photoPreviewOpen, setPhotoPreviewOpen] = useState(false);
  const showPhoto = photoUrl && failedPhotoUrl !== photoUrl;

  return (
    <div className="mt-auto space-y-3">
      <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-emerald-400 to-leaf text-[12px] font-extrabold text-white shadow-[0_6px_16px_-8px_rgba(5,150,105,0.7)]">
            {showPhoto ? (
              <button
                type="button"
                onClick={() => setPhotoPreviewOpen(true)}
                aria-label="Perbesar foto profil"
                className="size-full cursor-zoom-in"
              >
                <img
                  src={photoUrl}
                  alt=""
                  className="size-full object-cover"
                  onError={() => setFailedPhotoUrl(photoUrl)}
                />
              </button>
            ) : (
              initial
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-white">{name}</p>
            <p className="truncate text-[11px] text-emerald-100/65">Siswa</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-[12px] font-bold text-emerald-100/85 transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          {loggingOut ? "Keluar..." : "Keluar"}
        </button>

        <p className="mt-2 text-center text-[9.5px] font-semibold tracking-wide text-emerald-100/45">
          Build {__BUILD_STAMP__}
        </p>
      </div>
      {photoPreviewOpen && showPhoto && (
        <PhotoPreviewDialog
          src={photoUrl}
          onClose={() => setPhotoPreviewOpen(false)}
        />
      )}
    </div>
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
  const initial = name.charAt(0).toUpperCase();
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
        <SidebarFooter
          name={name}
          initial={initial}
          photoUrl={photoUrl}
          loggingOut={loggingOut}
          onLogout={handleLogout}
        />
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ink/5 bg-cream/90 backdrop-blur-xl px-5 lg:hidden">
        <Brand to="/siswa" />
        <div className="flex flex-1 items-center justify-end gap-2">
          <div className="flex-1" />
          <Link
            to="/siswa/notifikasi"
            aria-label="Buka notifikasi"
            className="inline-flex size-10 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink"
          >
            <Bell className="size-5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setNavOpen(true)}
            aria-label="Buka menu siswa"
            className="inline-flex size-10 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {navOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu siswa"
            onClick={() => setNavOpen(false)}
            className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
          />
          <aside className={`absolute left-0 top-0 flex h-full w-[280px] flex-col overflow-y-auto px-4 py-6 text-white lg:flex ${SIDEBAR_GRADIENT}`}>
            <div className="flex items-center justify-between">
              <Brand to="/siswa" tone="light" />
              <button
                type="button"
                aria-label="Tutup menu siswa"
                onClick={() => setNavOpen(false)}
                className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/10 text-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <Brand to="/siswa" tone="light" />
            <div className="mt-10">
              <SidebarNavigation onNavigate={() => setNavOpen(false)} />
            </div>
            <SidebarFooter
              name={name}
              initial={initial}
              photoUrl={photoUrl}
              loggingOut={loggingOut}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      <main className="mx-auto w-full max-w-[1080px] px-5 py-8 sm:px-8 lg:py-12">{children}</main>
    </div>
  );
}
