import { Users } from "lucide-react";

export default function EmptyState({ title, description, icon: Icon = Users }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/10 bg-cream/50 px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-white/80 text-moss ring-1 ring-ink/5">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="mt-3 text-[13.5px] font-extrabold text-ink">{title}</p>
      <p className="mt-1 max-w-[26rem] text-[12.5px] leading-relaxed text-moss">{description}</p>
    </div>
  );
}
