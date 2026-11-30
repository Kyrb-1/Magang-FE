import { ArrowRight, Bookmark } from "lucide-react";
import { Link } from "react-router-dom";

export default function JobCard({ job, saved, onToggleSave, canRegister }) {
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-5 transition-colors hover:border-leaf/40">
      <div className="flex items-start justify-between gap-3">
        <div
          className="grid size-12 shrink-0 place-items-center rounded-xl bg-forest text-base font-bold text-white"
        >
          {job.initial}
        </div>
        <button
          type="button"
          onClick={() => onToggleSave(job.id)}
          aria-label={saved ? "Hapus dari simpanan" : "Simpan lowongan"}
          aria-pressed={saved}
          className={`grid size-9 place-items-center rounded-full ring-1 transition ${
            saved
              ? "bg-emerald-700 text-lime-100 ring-emerald-700"
              : "bg-cream text-moss ring-ink/5 hover:bg-emerald-50 hover:text-emerald-700"
          }`}
        >
          <Bookmark className="size-4" fill={saved ? "currentColor" : "none"} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-bold tracking-[0.1em] text-emerald-700 uppercase">
          {job.category}
        </span>
        <span className="text-[10.5px] font-medium text-moss/70">{job.location}</span>
      </div>

      <h3 className="mt-2 text-[17px] leading-snug font-extrabold tracking-tight">{job.role}</h3>
      <p className="mt-1 text-[12.5px] text-moss">{job.company}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {job.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-cream px-2.5 py-1 text-[10.5px] font-semibold text-moss"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 pt-6">
        <div>
          <p className="text-[9.5px] font-semibold tracking-[0.14em] text-moss/70 uppercase">
            Uang saku
          </p>
          <p className="mt-0.5 text-[13.5px] font-extrabold">
            {job.pay}
            <span className="font-medium text-moss">/bln</span>
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-50 px-2.5 py-1.5 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-700/10">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          {job.close}
        </span>
      </div>

      {canRegister && (
        <Link
          to="/daftar"
          aria-label={`Mendaftar untuk melamar ${job.role} di ${job.company}`}
          className="group/cta mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-forest px-4 py-2.5 text-[12.5px] font-bold text-white transition-colors hover:bg-emerald-900"
        >
          Mendaftar
          <ArrowRight
            className="size-4 transition-transform group-hover/cta:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      )}
    </article>
  );
}
