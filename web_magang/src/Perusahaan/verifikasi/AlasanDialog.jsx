import { useEffect, useState } from "react";
import { CircleAlert, Loader2, RefreshCw, X } from "lucide-react";

const tones = {
  warning: {
    icon: "bg-amber-50 text-amber-700 ring-amber-700/15",
    button: "bg-amber-600 hover:bg-amber-700",
    Icon: RefreshCw,
  },
  danger: {
    icon: "bg-red-50 text-red-600 ring-red-600/15",
    button: "bg-red-600 hover:bg-red-700",
    Icon: CircleAlert,
  },
};

export default function AlasanDialog({
  title,
  description,
  label = "Catatan",
  confirmLabel = "Simpan",
  pendingLabel = "Menyimpan...",
  pending = false,
  error = "",
  tone = "danger",
  emptyMessage = "Catatan wajib diisi.",
  placeholder = "Tuliskan catatan yang jelas untuk pelamar...",
  onSubmit,
  onClose,
}) {
  const [catatan, setCatatan] = useState("");
  const [lokalError, setLokalError] = useState("");
  const palette = tones[tone] ?? tones.danger;
  const Icon = palette.Icon;

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape" && !pending) onClose();
    };

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, pending]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const nilai = catatan.trim();

    if (!nilai) {
      setLokalError(emptyMessage);
      return;
    }

    setLokalError("");
    onSubmit(nilai);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-5">
      <button
        type="button"
        aria-label="Tutup dialog"
        onClick={pending ? undefined : onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
      />

      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="alasan-title"
        onSubmit={handleSubmit}
        className="relative w-full max-w-[460px] rounded-[22px] border border-ink/5 bg-cream p-5 shadow-[0_40px_80px_-30px_rgba(10,28,19,0.6)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <span className={`grid size-10 shrink-0 place-items-center rounded-2xl ring-1 ${palette.icon}`}>
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            aria-label="Tutup dialog"
            className="grid size-8 place-items-center rounded-full text-moss transition hover:bg-white/70 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <h2 id="alasan-title" className="mt-4 text-[16px] font-extrabold tracking-tight text-ink">
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 text-[13px] leading-relaxed text-moss">{description}</p>
        )}

        <label htmlFor="catatan-verifikasi" className="mt-4 block text-[12.5px] font-bold text-ink/80">
          {label}
        </label>
        <textarea
          id="catatan-verifikasi"
          value={catatan}
          onChange={(event) => {
            setCatatan(event.target.value);
            setLokalError("");
          }}
          rows={4}
          maxLength={1000}
          autoFocus
          placeholder={placeholder}
          className="mt-1.5 w-full resize-y rounded-2xl border border-ink/12 bg-white px-4 py-3 text-[13.5px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none"
        />
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="text-[11.5px] text-moss">{catatan.length}/1000 karakter</p>
          {lokalError && (
            <p className="text-[11.5px] font-semibold text-red-700">{lokalError}</p>
          )}
        </div>

        {error && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-[12px] leading-relaxed font-semibold text-red-700 ring-1 ring-red-600/15">
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="rounded-full border border-ink/10 bg-white/70 px-4 py-2.5 text-[12.5px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={pending}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[12.5px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-70 ${palette.button}`}
          >
            {pending && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
            {pending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
