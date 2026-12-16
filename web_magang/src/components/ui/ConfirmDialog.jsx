import { CircleAlert, Loader2, Send, Trash2, X } from "lucide-react";

const tones = {
  danger: {
    icon: "bg-red-50 text-red-800 ring-red-800/15",
    button: "bg-red-800 hover:bg-red-900",
  },
  primary: {
    icon: "bg-emerald-50 text-emerald-700 ring-emerald-700/15",
    button: "bg-emerald-700 hover:bg-emerald-800",
  },
};

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Hapus",
  pendingLabel = "Menghapus...",
  pending = false,
  error = "",
  tone = "danger",
  icon: Icon = tone === "primary" ? Send : Trash2,
  secondaryLabel = "",
  onSecondary,
  onConfirm,
  onClose,
  children,
}) {
  if (!open) return null;

  const palette = tones[tone] ?? tones.danger;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-5">
      <button
        type="button"
        aria-label="Tutup konfirmasi"
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="relative w-full max-w-[420px] rounded-[22px] border border-ink/5 bg-cream p-5 shadow-[0_40px_80px_-30px_rgba(10,28,19,0.6)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-2xl ring-1 ${palette.icon}`}
          >
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup konfirmasi"
            className="grid size-8 place-items-center rounded-full text-moss transition hover:bg-white/70 hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <h2 id="confirm-title" className="mt-4 text-[16px] font-extrabold tracking-tight text-ink">
          {title}
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-moss">{description}</p>

        {children && <div className="mt-4">{children}</div>}

        {error && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-[12px] leading-relaxed font-semibold text-red-700 ring-1 ring-red-600/15">
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-ink/10 bg-white/70 px-4 py-2.5 text-[12.5px] font-bold text-moss transition hover:text-ink"
          >
            Batal
          </button>
          {secondaryLabel && (
            <button
              type="button"
              onClick={onSecondary}
              className="rounded-full border border-emerald-700/20 bg-white px-4 py-2.5 text-[12.5px] font-bold text-emerald-800 transition hover:bg-emerald-50"
            >
              {secondaryLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[12.5px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-70 ${palette.button}`}
          >
            {pending && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
            {pending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
