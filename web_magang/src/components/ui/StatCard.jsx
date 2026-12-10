import { Link } from "react-router-dom";
import { statTones } from "./statTones";

export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  loading = false,
  to,
  tone = "neutral",
}) {
  const styles = statTones[tone] ?? statTones.neutral;
  const className = `relative block overflow-hidden rounded-2xl border ${styles.border} bg-white p-5 transition duration-200 ${
    to
      ? "cursor-pointer hover:-translate-y-1 hover:border-leaf/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 motion-reduce:transform-none"
      : ""
  }`;

  const content = (
    <>
      {styles.accent && (
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-1 ${styles.accent}`}
        />
      )}

      <div className="flex items-start justify-between gap-2">
        <span className={`grid size-10 place-items-center rounded-xl ${styles.icon}`}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-4 text-[10.5px] font-bold tracking-[0.1em] text-moss/70 uppercase">{label}</p>

      {loading ? (
        <div className="mt-2 h-7 w-16 animate-pulse rounded-lg bg-ink/10" />
      ) : (
        <p className={`mt-1 text-[28px] leading-none font-extrabold tracking-[-0.03em] ${styles.value}`}>
          {value}
        </p>
      )}

      {hint && <p className="mt-2 text-[11.5px] leading-relaxed text-moss">{hint}</p>}
    </>
  );

  return to ? (
    <Link to={to} aria-label={`${label}: ${value}. Buka halaman lowongan`} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
