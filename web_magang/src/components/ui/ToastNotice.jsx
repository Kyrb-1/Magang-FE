import { useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const types = {
  success: {
    icon: CheckCircle2,
    role: "status",
    color: "border-emerald-700/15 bg-white text-emerald-950",
    iconColor: "text-emerald-700",
  },
  error: {
    icon: AlertCircle,
    role: "alert",
    color: "border-red-600/15 bg-white text-red-900",
    iconColor: "text-red-700",
  },
  info: {
    icon: Info,
    role: "status",
    color: "border-sky-700/15 bg-white text-sky-950",
    iconColor: "text-sky-700",
  },
};

export default function ToastNotice({
  message,
  onClose,
  type = "success",
  duration = 5000,
}) {
  const closeRef = useRef(onClose);
  const config = types[type] ?? types.success;
  const Icon = config.icon;

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!message) return undefined;

    const timer = window.setTimeout(() => closeRef.current?.(), duration);

    return () => window.clearTimeout(timer);
  }, [message, duration]);

  if (!message) return null;

  return (
    <div className="toast-enter fixed top-4 right-4 z-[100] w-[min(24rem,calc(100vw-2rem))]">
      <div role={config.role} aria-live={config.role === "alert" ? "assertive" : "polite"}>
        <button
          type="button"
          aria-label={`Tutup notifikasi: ${message}`}
          onClick={onClose}
          className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left shadow-lg ${config.color}`}
        >
          <Icon className={`mt-0.5 size-5 shrink-0 ${config.iconColor}`} aria-hidden="true" />
          <span className="min-w-0 flex-1 text-[13px] leading-relaxed font-semibold">
            {message}
          </span>
          <X className="mt-0.5 size-4 shrink-0 opacity-60" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
