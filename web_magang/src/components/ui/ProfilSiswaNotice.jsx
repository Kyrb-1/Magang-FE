import { ArrowRight, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

export default function ProfilSiswaNotice({ description }) {
  return (
    <section
      role="status"
      className="flex flex-col gap-4 rounded-2xl border border-emerald-700/15 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:bg-surface"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          <UserRound className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-[13.5px] font-extrabold text-ink">Profil siswa belum tersedia</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-moss">{description}</p>
        </div>
      </div>
      <Link
        to="/siswa/profil"
        className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-forest px-4 py-2 text-[12px] font-bold text-white transition hover:bg-leaf focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 dark:bg-leaf dark:hover:bg-emerald-500"
      >
        Lengkapi profil
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </section>
  );
}
