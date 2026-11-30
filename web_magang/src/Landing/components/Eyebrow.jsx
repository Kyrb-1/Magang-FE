export default function Eyebrow({ children, className = "" }) {
  return (
    <span
      className={`inline-flex -rotate-2 items-center gap-2 rounded-full border border-emerald-800/15 bg-emerald-50/80 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-emerald-800 uppercase ${className}`}
    >
      <span className="size-1.5 rounded-full bg-emerald-500" />
      {children}
    </span>
  );
}
