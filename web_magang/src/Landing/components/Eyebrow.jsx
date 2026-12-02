export default function Eyebrow({ children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.12em] text-moss uppercase ${className}`}
    >
      <span aria-hidden="true" className="h-px w-6 bg-emerald-700/60" />
      {children}
    </span>
  );
}
