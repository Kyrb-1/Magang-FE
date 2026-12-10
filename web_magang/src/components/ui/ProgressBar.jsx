const ukuran = {
  sm: "h-2",
  md: "h-2.5",
};

export default function ProgressBar({
  value = 0,
  label = "Progres",
  size = "md",
  className = "",
}) {
  const persen = Math.min(Math.max(Number(value) || 0, 0), 100);

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(persen)}
      aria-label={label}
      className={`w-full overflow-hidden rounded-full bg-cream-deep ring-1 ring-ink/10 ring-inset dark:bg-white/10 dark:ring-white/20 ${ukuran[size] ?? ukuran.md} ${className}`}
    >
      <span
        className="block h-full rounded-full bg-linear-to-r from-emerald-500 to-leaf transition-[width] duration-300 ease-out dark:from-emerald-400 dark:to-emerald-500"
        style={{ width: `${persen}%` }}
      />
    </div>
  );
}
