import { Check, Clock, Search, UserRound } from "lucide-react";
import { jobDetails, profileHighlights, searchHighlights, workModes } from "../data";
import Eyebrow from "./Eyebrow";
import Reveal from "./Reveal";

function OpportunitySearchCard() {
  return (
    <article className="relative h-full overflow-hidden rounded-2xl border border-ink/10 bg-emerald-50/60 p-7 sm:p-9">
      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-md bg-white px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-forest uppercase">
              Pencarian lowongan
            </span>
            <h3 className="mt-4 max-w-md text-[1.35rem] leading-tight font-extrabold tracking-tight sm:text-2xl">
              Temukan peluang yang sesuai kebutuhanmu.
            </h3>
          </div>
          <span className="hidden size-12 shrink-0 place-items-center rounded-xl bg-white text-forest sm:grid">
            <Search className="size-6" aria-hidden="true" />
          </span>
        </div>

        <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-emerald-950/70">
          Saring lowongan dan bandingkan informasi yang tersedia sebelum mengajukan lamaran.
        </p>

        <div className="mt-6 flex max-w-md flex-wrap gap-2">
          {searchHighlights.map((item) => (
            <span
              key={item}
              className="rounded-full bg-white px-3.5 py-2 text-[11.5px] font-semibold text-forest"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

function ApplicationTrackingCard() {
  return (
    <article className="relative h-full overflow-hidden rounded-2xl bg-forest p-7 text-cream sm:p-8">
      <div className="relative z-10 flex h-full flex-col">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-lime-200/80 uppercase">
            Proses lamaran
          </p>
          <h3 className="mt-5 text-xl leading-tight font-extrabold tracking-tight text-white">
            Pantau perkembangan pengajuanmu.
          </h3>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-emerald-100/75">
          Lihat status dan riwayat lamaran dari akunmu.
        </p>

        <div className="mt-auto space-y-2 pt-8">
          {["Status pengajuan", "Riwayat lamaran"].map((item) => (
            <div key={item} className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5">
              <Check className="size-4 shrink-0 text-lime-200" aria-hidden="true" />
              <span className="text-[12px] font-semibold text-emerald-50">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

function ProfileCard() {
  return (
    <article className="h-full rounded-[28px] border border-ink/10 bg-white p-7">
      <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-forest">
        <UserRound className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-[1.05rem] leading-snug font-extrabold tracking-tight">
        Siapkan profil untuk mendukung lamaran
      </h3>
      <p className="mt-2 text-[13px] leading-relaxed text-moss">
        Kelola informasi dan dokumen yang diperlukan melalui akunmu.
      </p>
      <ul className="mt-5 space-y-2.5">
        {profileHighlights.map((item) => (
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

function OpportunityInfoCard() {
  return (
    <article className="h-full rounded-[28px] border border-ink/10 bg-white p-7">
      <p className="text-[10px] font-bold tracking-[0.18em] text-moss/70 uppercase">
        Informasi lowongan
      </p>
      <h3 className="mt-2 text-[1.35rem] leading-tight font-extrabold tracking-tight">
        Pertimbangkan informasi yang tersedia.
      </h3>
      <p className="mt-3 text-[13px] leading-relaxed text-moss">
        Detail dapat berbeda di setiap lowongan. Periksa informasi yang dicantumkan perusahaan
        sebelum mengajukan lamaran.
      </p>
      <ul className="mt-5 space-y-2.5">
        {jobDetails.map((item) => (
          <li key={item} className="flex items-start gap-2 text-[12px] text-ink/80">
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
          Bandingkan sistem kerja yang dicantumkan pada setiap lowongan.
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
            <OpportunitySearchCard />
          </Reveal>
          <Reveal delay={80}>
            <ApplicationTrackingCard />
          </Reveal>
          <Reveal delay={40}>
            <ProfileCard />
          </Reveal>
          <Reveal delay={80}>
            <OpportunityInfoCard />
          </Reveal>
          <Reveal delay={120}>
            <WorkModeCard />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
