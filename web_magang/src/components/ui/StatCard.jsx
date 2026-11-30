import { Link } from "react-router-dom";

export default function StatCard({ icon: Icon, label, value, hint, loading = false, to }) {
  const className = `block rounded-2xl border border-ink/10 bg-white p-5 transition duration-200 ${
    to
      ? "cursor-pointer hover:-translate-y-1 hover:border-leaf/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 motion-reduce:transform-none"
      : ""
  }`;

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className="grid size-10 place-items-center rounded-xl bg-forest text-white">
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-4 text-[10.5px] font-bold tracking-[0.1em] text-moss/70 uppercase">{label}</p>

      {loading ? (
        <div className="mt-2 h-7 w-16 animate-pulse rounded-lg bg-cream-deep/70" />
      ) : (
        <p className="mt-1 text-[28px] leading-none font-extrabold tracking-[-0.03em] text-ink">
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
