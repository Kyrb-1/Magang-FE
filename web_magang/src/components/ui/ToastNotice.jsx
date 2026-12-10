import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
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
  const messages = [...new Set((Array.isArray(message) ? message : [message])
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean))];
  const signature = messages.join("|");

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!signature) return undefined;

    const timer = window.setTimeout(() => closeRef.current?.(), duration);

    return () => window.clearTimeout(timer);
  }, [signature, duration]);

  if (messages.length === 0) return null;

  return createPortal(
    <div className="toast-enter fixed top-4 right-4 z-[9999] w-[min(24rem,calc(100vw-2rem))]">
      <div
        role={config.role}
        aria-live={config.role === "alert" ? "assertive" : "polite"}
        className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left shadow-lg ${config.color}`}
      >
        <Icon className={`mt-0.5 size-5 shrink-0 ${config.iconColor}`} aria-hidden="true" />
        <div className="max-h-[60vh] min-w-0 flex-1 overflow-y-auto text-[13px] leading-relaxed font-semibold">
          {messages.length === 1 ? (
            messages[0]
          ) : (
            <ul className="list-disc space-y-1 pl-4">
              {messages.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="grid size-6 shrink-0 place-items-center rounded-full opacity-60 transition hover:opacity-100"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>,
    document.body,
  );
}
