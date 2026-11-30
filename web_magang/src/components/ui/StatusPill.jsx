import { CircleAlert, CircleCheck, CircleX, Clock, Info } from "lucide-react";

const tones = {
  success: "bg-emerald-50 text-emerald-800 ring-emerald-700/15",
  warning: "bg-amber-50 text-amber-800 ring-amber-700/15",
  info: "bg-sky-50 text-sky-900 ring-sky-700/15",
  danger: "bg-red-50 text-red-800 ring-red-600/15",
  neutral: "bg-ink/5 text-moss ring-ink/10",
};

const icons = {
  success: CircleCheck,
  warning: CircleAlert,
  info: Info,
  danger: CircleX,
  neutral: Clock,
};

export default function StatusPill({ tone = "neutral", children }) {
  const Icon = icons[tone] ?? icons.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold ring-1 ${tones[tone] ?? tones.neutral}`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {children}
    </span>
  );
}
