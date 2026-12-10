import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "../Landing/components/Brand";

export default function AuthLayout({ title, description, benefits, children }) {
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[1.02fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-forest p-10 text-cream lg:flex lg:flex-col xl:p-14">
        <div className="relative z-10">
          <Brand to="/" tone="light" />
        </div>

        <div className="relative z-10 my-auto max-w-[26rem] py-12">
          <h2 className="text-[2rem] leading-[1.08] font-extrabold tracking-[-0.03em] xl:text-[2.4rem]">
            {title}
          </h2>
          {description ? (
            <p className="mt-4 max-w-[24rem] text-[14px] leading-relaxed text-emerald-100/75">
              {description}
            </p>
          ) : null}

          <ul className="mt-9 space-y-3.5">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3 text-[13px] leading-relaxed text-emerald-50/90">
                <span className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-lime-300/20 text-lime-200 ring-1 ring-lime-200/25">
                  <Check className="size-3" strokeWidth={2.6} aria-hidden="true" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 mt-8 text-[11px] text-emerald-100/40">
          © 2026 RuangMagang. Seluruh hak cipta dilindungi.
        </p>
      </aside>

      <main className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:hidden">
          <Brand to="/" />
          <Link
            to="/"
            className="rounded-full border border-ink/10 bg-white/70 px-3.5 py-2 text-[12px] font-bold text-moss transition hover:text-ink"
          >
            Beranda
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pt-4 pb-12 sm:px-8 lg:py-14">
          <div className="w-full max-w-[430px]">{children}</div>
        </div>
      </main>
    </div>
  );
}
