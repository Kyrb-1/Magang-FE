import { Check, Clock, Sparkles } from "lucide-react";
import { projectHighlights, workModes } from "../data";
import Eyebrow from "./Eyebrow";
import Reveal from "./Reveal";

const siswaChartBars = [34, 46, 40, 58, 52, 68, 74, 62, 86, 92];

function MentorCard() {
  return (
    <article className="relative h-full overflow-hidden rounded-2xl border border-ink/10 bg-emerald-50/60 p-7 sm:p-9">
      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-md bg-white px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-forest uppercase">
              Mentoring
            </span>
            <h3 className="mt-4 max-w-md text-[1.35rem] leading-tight font-extrabold tracking-tight sm:text-2xl">
              Mentor yang benar-benar hadir, bukan sekadar nama di dokumen.
            </h3>
          </div>
          <span className="hidden size-12 shrink-0 place-items-center rounded-xl bg-white text-forest sm:grid">
            <Sparkles className="size-6" aria-hidden="true" />
          </span>
        </div>

        <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-emerald-950/70">
          Setiap siswa sekolah mendapatkan satu mentor yang berdiskusi setiap minggu, memberikan umpan
          balik atas pekerjaan, dan membantu merapikan portofolio.
        </p>

        <div className="mt-6 max-w-md space-y-2">
          <div className="flex items-end gap-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-forest text-[10px] font-bold text-white">
              D
            </span>
            <div className="rounded-xl rounded-bl-sm bg-white px-3.5 py-2 text-[12.5px] text-ink">
              Sudah mencoba optimistic update pada formulirnya?
            </div>
          </div>
          <div className="flex items-end justify-end gap-2">
            <div className="rounded-xl rounded-br-sm bg-forest px-3.5 py-2 text-[12.5px] text-white">
              Sudah! Sekarang loading-nya tidak terasa.
            </div>
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-cream-deep text-[10px] font-bold text-forest ring-1 ring-ink/5">
              R
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

function SiswaStatCard() {
  return (
    <article className="relative h-full overflow-hidden rounded-2xl bg-forest p-7 text-cream sm:p-8">
      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold tracking-[0.2em] text-lime-200/80 uppercase">
            Hasil siswa 2025
          </p>
          <span className="rounded-md bg-white/10 px-2.5 py-1 text-[9.5px] font-bold tracking-wider text-emerald-50 uppercase">
            Data internal
          </span>
        </div>

        <p className="mt-8 text-[4.25rem] leading-none font-extrabold tracking-[-0.04em] text-white">
          92%
        </p>
        <p className="mt-4 max-w-[15rem] text-[13px] leading-relaxed text-emerald-100/75">
          siswa menerima panggilan wawancara dalam 3 minggu pertama setelah melamar.
        </p>

        <div className="mt-auto flex items-end gap-1.5 pt-8" aria-hidden="true">
          {siswaChartBars.map((height, index) => (
            <span
              key={index}
              style={{ height: `${height * 0.42}px` }}
              className="w-full rounded-t-sm bg-emerald-100/60"
            />
          ))}
        </div>
      </div>
    </article>
  );
}

function ProjectCard() {
  return (
    <article className="h-full rounded-[28px] border border-ink/10 bg-white p-7">
      <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-forest">
        <Sparkles className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-[1.05rem] leading-snug font-extrabold tracking-tight">
        Proyek nyata sejak minggu pertama
      </h3>
      <p className="mt-2 text-[13px] leading-relaxed text-moss">
        Bukan tugas simulasi. Anda terlibat langsung dalam pekerjaan tim yang benar-benar digunakan.
      </p>
      <ul className="mt-5 space-y-2.5">
        {projectHighlights.map((item) => (
          <li key={item} className="flex items-start gap-2 text-[12.5px] text-ink/80">
            <span className="mt-px grid size-4 shrink-0 place-items-center rounded-full bg-lime-100 text-emerald-700">
              <Check className="size-2.5" aria-hidden="true" />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </article>
  );
}

function SalaryCard() {
  return (
    <article className="h-full rounded-[28px] border border-ink/10 bg-white p-7">
      <p className="text-[10px] font-bold tracking-[0.18em] text-moss/70 uppercase">
        Rata-rata uang saku
      </p>
      <p className="mt-2 text-[1.9rem] leading-none font-extrabold tracking-tight">
        Rp 1,5–4,5
        <span className="ml-1 text-sm font-semibold text-moss">juta/bln</span>
      </p>
      <div className="relative mt-6 h-2 rounded-full bg-cream">
        <div className="absolute inset-y-0 left-0 w-[74%] rounded-full bg-leaf" />
        <span className="absolute -top-[5px] left-[74%] size-4 -translate-x-1/2 rounded-full border-2 border-white bg-leaf shadow-[0_2px_6px_rgba(5,120,70,0.4)]" />
      </div>
      <div className="mt-2 flex justify-between text-[10px] font-medium text-moss/70">
        <span>Rp 1,5 jt</span>
        <span>Rp 4,5 jt</span>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-moss">
        Tertera jelas sejak awal. Tidak ada pembahasan uang saku di kemudian hari.
      </p>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
        <span className="grid size-4 place-items-center rounded-full bg-lime-100">
          <Check className="size-2.5" aria-hidden="true" />
        </span>
        Tertera di setiap lowongan
      </p>
    </article>
  );
}

function WorkModeCard() {
  return (
    <article className="relative h-full overflow-hidden rounded-2xl border border-ink/10 bg-cream-deep p-7">
      <div className="relative z-10">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-forest uppercase">
          <Clock className="size-3" aria-hidden="true" /> Waktu
        </span>
        <h3 className="mt-4 text-[1.05rem] leading-snug font-extrabold tracking-tight">
          Fleksibel, mengikuti jadwal sekolah
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-lime-950/70">
          Pilih skema yang paling sesuai dengan jadwal sekolah Anda.
        </p>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {workModes.map((mode) => (
            <span
              key={mode}
              className="rounded-md bg-white px-3 py-1.5 text-[11px] font-bold text-forest"
            >
              {mode}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function WhyUs() {
  return (
    <section id="kenapa" className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-end">
          <Reveal>
            <Eyebrow>Kenapa RuangMagang</Eyebrow>
            <h2 className="mt-5 text-[2rem] leading-[1.06] font-extrabold tracking-[-0.03em] sm:text-[2.6rem]">
              Magang tidak harus
              <br className="hidden sm:block" /> membingungkan.
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="max-w-md text-[15px] leading-relaxed text-moss lg:pb-1">
              Kami menyederhanakan bagian yang paling merepotkan: mencari tempat magang, mengurus
              berkas, dan memastikan program magang benar-benar memberikan pembelajaran.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Reveal className="md:col-span-2">
            <MentorCard />
          </Reveal>
          <Reveal delay={80}>
            <SiswaStatCard />
          </Reveal>
          <Reveal delay={40}>
            <ProjectCard />
          </Reveal>
          <Reveal delay={80}>
            <SalaryCard />
          </Reveal>
          <Reveal delay={120}>
            <WorkModeCard />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
