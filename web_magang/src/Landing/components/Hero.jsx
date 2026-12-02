import { ArrowRight, Play } from "lucide-react";
import { heroAvatars, stats } from "../data";
import HeroPreview from "./HeroPreview";
import Reveal from "./Reveal";

export default function Hero() {
  return (
    <section id="atas" className="relative overflow-hidden">
      <div className="relative mx-auto w-full max-w-[1180px] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 lg:pt-20 lg:pb-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div>

            <Reveal delay={80}>
              <h1 className="mt-6 text-[2.2rem] leading-[0.98] font-extrabold tracking-[-0.035em] min-[380px]:text-[2.6rem] sm:text-[3.4rem] lg:text-[4.1rem]">
                Magang yang
                <br />
                membuka jalan{" "}
                <span className="relative inline-block">
                  <em className="text-gradient-green font-serif text-[1.08em] font-normal italic">
                    karier Anda.
                  </em>
                </span>
              </h1>
            </Reveal>

            <Reveal delay={140}>
              <p className="mt-7 max-w-[30rem] text-[15.5px] leading-relaxed text-moss sm:text-base">
                Satu profil, ratusan lowongan dari perusahaan yang serius membimbing. Pilih lowongan
                yang sesuai, ajukan lamaran, dan pelajari keterampilan yang benar-benar dibutuhkan di
                dunia kerja.
              </p>
            </Reveal>

            <Reveal delay={200}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#lowongan"
                  className="group inline-flex items-center gap-2 rounded-lg bg-forest px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-900"
                >
                  Cari magang sekarang
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
                <a
                  href="#cara-kerja"
                  className="group inline-flex items-center gap-2.5 rounded-lg border border-ink/15 bg-white py-2 pr-5 pl-2 text-sm font-bold text-ink transition hover:border-emerald-700/35"
                >
                  <span className="grid size-8 place-items-center rounded-md bg-forest text-white">
                    <Play className="size-3.5 translate-x-px" fill="currentColor" aria-hidden="true" />
                  </span>
                  Lihat cara kerjanya
                </a>
              </div>
            </Reveal>

            <Reveal delay={260}>
              <div className="mt-8 flex items-center gap-3">
                <div className="flex -space-x-2.5">
                  {heroAvatars.map((avatar) => (
                    <span
                      key={avatar.initials}
                      className={`grid size-8 place-items-center rounded-full border-2 border-cream bg-gradient-to-br ${avatar.tone} text-[9.5px] font-bold text-white`}
                    >
                      {avatar.initials}
                    </span>
                  ))}
                </div>
                <p className="text-xs leading-snug text-moss">
                  <span className="font-bold text-ink">4.800+ siswa sekolah</span> telah memulai
                  <br className="hidden sm:block" /> tahun ini. Kapan giliran Anda?
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={180} className="relative">
            <HeroPreview />
          </Reveal>
        </div>

        <Reveal delay={120}>
          <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 sm:mt-20 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-cream/95 px-5 py-6 backdrop-blur sm:px-6">
                <p className="text-2xl font-extrabold tracking-tight sm:text-[1.75rem]">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11.5px] leading-snug text-moss sm:text-xs">{stat.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
