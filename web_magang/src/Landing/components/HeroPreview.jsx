import { Bookmark, Check, MapPin } from "lucide-react";
import { featuredJob } from "../data";

export default function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[400px] lg:mr-0 lg:ml-auto lg:max-w-[410px]">
      <div className="relative rounded-2xl border border-ink/10 bg-white p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-lg bg-forest text-sm font-bold text-white">
              {featuredJob.initial}
            </div>
            <div>
              <p className="text-[13px] leading-tight font-bold">{featuredJob.company}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-moss">
                <MapPin className="size-3" aria-hidden="true" />
                {featuredJob.location}
              </p>
            </div>
          </div>
          <span className="grid size-8 place-items-center rounded-lg bg-cream text-moss">
            <Bookmark className="size-4" aria-hidden="true" />
          </span>
        </div>

        <div className="mt-5">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-cream-deep px-2 py-0.5 text-[10px] font-bold tracking-wider text-forest uppercase">
              Dibuka
            </span>
            <span className="text-[10px] font-bold tracking-wider text-moss/70 uppercase">
              {featuredJob.category}
            </span>
          </div>
          <h3 className="mt-2 text-xl leading-tight font-extrabold tracking-tight">
            Frontend Engineer
            <br />
            Intern
          </h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {featuredJob.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-cream px-2.5 py-1 text-[10.5px] font-semibold text-moss"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-ink/10 bg-white px-4 py-3">
          <div>
            <p className="text-[9.5px] font-semibold tracking-[0.12em] text-moss/70 uppercase">
              Uang saku
            </p>
            <p className="mt-0.5 text-[13.5px] font-extrabold">
              {featuredJob.pay}
              <span className="font-medium text-moss">/bln</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-cream px-2.5 py-1 text-[10px] font-bold text-forest">
            <span className="size-1.5 rounded-full bg-leaf" />
            {featuredJob.close}
          </span>
        </div>

        <div className="mt-3 rounded-lg bg-forest py-2.5 text-center text-sm font-bold text-white">
          Lamar sekarang
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-xl border border-ink/10 bg-white px-3 py-2">
        <span className="grid size-6 place-items-center rounded-md bg-cream-deep text-forest">
          <Check className="size-3.5" aria-hidden="true" />
        </span>
        <span className="text-[11px] font-bold">Lamaran terkirim</span>
      </div>

      <div className="mt-2 flex items-center gap-3 rounded-xl border border-ink/10 bg-white px-3.5 py-2.5">
        <span className="grid size-9 place-items-center rounded-full bg-cream-deep text-[10.5px] font-bold text-forest">
          DP
        </span>
        <div>
          <p className="text-[9px] font-semibold tracking-[0.12em] text-moss/70 uppercase">
            Mentor Anda
          </p>
          <p className="text-[11.5px] font-bold">Kak Dinda · siap membantu</p>
        </div>
        <span className="ml-1 size-2 rounded-full bg-emerald-500" />
      </div>

      <div className="mt-2 flex items-center justify-between rounded-xl border border-ink/10 bg-cream px-3.5 py-2">
        <div className="flex items-center gap-2">
          <p className="text-base leading-none font-extrabold text-forest">92%</p>
          <p className="mt-1 text-[7.5px] leading-tight font-bold tracking-wide text-forest/80 uppercase">
            lolos
            <br />
            seleksi
          </p>
        </div>
      </div>
    </div>
  );
}
