import { CircleAlert, Lock, X } from "lucide-react";
import ToastNotice from "../../components/ui/ToastNotice";

export function SuccessNotice({ message, onClose }) {
  return <ToastNotice message={message} onClose={onClose} />;
}

export function InlineError({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-red-600/15 bg-red-50 px-4 py-3">
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
      <p className="flex-1 text-[12.5px] leading-relaxed font-semibold text-red-800">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pesan kesalahan"
          className="grid size-6 place-items-center rounded-full text-red-700 transition hover:bg-white/60"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function InlineInfo({ message }) {
  if (!message) return null;

  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-cream/70 px-4 py-3">
      <Lock className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden="true" />
      <p className="flex-1 text-[12.5px] leading-relaxed font-semibold text-moss">{message}</p>
    </div>
  );
}

export function ErrorPanel({ title, description, onRetry }) {
  return (
    <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
      <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
      <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">{title}</p>
      <p className="mx-auto mt-1 max-w-[32rem] text-[12.5px] leading-relaxed text-amber-800">
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
        >
          Coba lagi
        </button>
      )}
    </div>
  );
}
