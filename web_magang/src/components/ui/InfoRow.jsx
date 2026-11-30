export default function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 border-b border-ink/5 py-2.5 last:border-0 last:pb-0">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-cream-deep/70 text-moss">
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wide text-moss/80 uppercase">{label}</p>
        <p className="truncate text-[13px] font-bold text-ink">{value || "—"}</p>
      </div>
    </div>
  );
}
