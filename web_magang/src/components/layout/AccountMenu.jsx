import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import PhotoPreviewDialog from "../ui/PhotoPreviewDialog";

function Avatar({ name, avatarUrl, showAvatar, onError, sizeClass, textClass }) {
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-leaf font-bold text-white ${sizeClass} ${textClass}`}
    >
      {showAvatar ? (
        <img
          src={avatarUrl}
          alt=""
          decoding="async"
          className="size-full object-cover"
          onError={onError}
        />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  );
}

export default function AccountMenu({
  name,
  roleLabel,
  profilTo,
  avatarUrl = "",
  loggingOut,
  onLogout,
}) {
  const [open, setOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const area = pathname.split("/")[1];
  const profilHref = profilTo || (area ? `/${area}/profil` : "/");
  const showAvatar = Boolean(avatarUrl) && failedAvatarUrl !== avatarUrl;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleProfil = () => {
    setOpen(false);
    navigate(profilHref);
  };

  const handleLogout = () => {
    setOpen(false);
    onLogout();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Akun ${name}`}
        className="flex items-center gap-2.5 rounded-full border border-ink/10 bg-white/80 py-1 pr-2.5 pl-1 transition hover:border-ink/20 hover:bg-white"
      >
        <Avatar
          name={name}
          avatarUrl={avatarUrl}
          showAvatar={showAvatar}
          onError={() => setFailedAvatarUrl(avatarUrl)}
          sizeClass="size-8"
          textClass="text-[11px]"
        />
        <span className="hidden min-w-0 text-left sm:block">
          <span className="block max-w-[150px] truncate text-[12.5px] leading-tight font-bold text-ink">
            {name}
          </span>
          <span className="block max-w-[150px] truncate text-[10.5px] leading-tight font-semibold text-ink/50">
            {roleLabel}
          </span>
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-ink/45 transition ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute top-full right-0 z-50 mt-2 w-64 rounded-2xl border border-ink/10 bg-white p-2 shadow-xl">
          <div className="flex items-center gap-2.5 rounded-xl bg-cream/70 p-2.5">
            {showAvatar ? (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                aria-label="Perbesar foto profil"
                className="size-10 shrink-0 cursor-zoom-in overflow-hidden rounded-full"
              >
                <img src={avatarUrl} alt="" decoding="async" className="size-full object-cover" />
              </button>
            ) : (
              <Avatar
                name={name}
                avatarUrl={avatarUrl}
                showAvatar={false}
                sizeClass="size-10"
                textClass="text-[13px]"
              />
            )}
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-ink">{name}</p>
              <p className="truncate text-[11px] font-semibold text-ink/50">{roleLabel}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleProfil}
            className="mt-2 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] font-bold text-ink transition hover:bg-cream"
          >
            <UserRound className="size-4 text-ink/60" aria-hidden="true" />
            Profil
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut className="size-4" aria-hidden="true" />
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      )}

      {previewOpen && showAvatar && (
        <PhotoPreviewDialog src={avatarUrl} onClose={() => setPreviewOpen(false)} />
      )}
    </div>
  );
}
