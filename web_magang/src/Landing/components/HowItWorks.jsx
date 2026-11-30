import { Sparkles } from "lucide-react";
import { steps } from "../data";
import Eyebrow from "./Eyebrow";
import Reveal from "./Reveal";

export default function HowItWorks() {
  return (
    <section id="cara-kerja" className="relative overflow-hidden py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-0 size-[420px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,249,157,0.4),transparent_68%)] blur-2xl"
      />
      <div className="relative mx-auto w-full max-w-[1180px] px-5 sm:px-8">
        <div className="max-w-xl">
          <Reveal>
            <Eyebrow>Cara kerja</Eyebrow>
            <h2 className="mt-5 text-[2rem] leading-[1.06] font-extrabold tracking-[-0.03em] sm:text-[2.6rem]">
              Tiga langkah,
              <br className="hidden sm:block" /> tanpa proses rumit.
            </h2>
          </Reveal>
        </div>

        <div className="relative mt-12 grid gap-5 lg:grid-cols-3 lg:gap-4">
          <div
            aria-hidden="true"
            className="absolute top-11 right-[12%] left-[12%] hidden border-t-2 border-dashed border-emerald-800/20 lg:block"
          />
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 90}>
              <article className="relative flex h-full flex-col rounded-[26px] border border-ink/10 bg-white/80 p-6 backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-700 to-leaf text-[13px] font-extrabold text-lime-50 shadow-[0_14px_26px_-16px_rgba(5,120,70,0.9)]">
                    {step.number}
                  </span>
                  <span className="rounded-full bg-cream px-2.5 py-1 text-[9.5px] font-bold tracking-[0.1em] text-moss uppercase ring-1 ring-ink/5">
                    {step.note}
                  </span>
                </div>
                <h3 className="mt-5 text-[1.05rem] leading-snug font-extrabold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-moss">{step.description}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-emerald-800/20 bg-white/50 px-5 py-4">
            <Sparkles className="size-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <p className="text-[13px] leading-relaxed text-moss">
              Rata-rata mahasiswa menerima balasan pertama dalam{" "}
              <span className="font-bold text-ink">4 hari kerja</span>. Apabila melewati 10 hari, kami
              membantu menindaklanjuti langsung ke perekrut.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
