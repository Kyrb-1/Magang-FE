import {
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  Info,
  MapPin,
  Wallet,
} from "lucide-react";

const selectionTips = [
  {
    title: "Bidang",
    description: "Pilih pekerjaan yang sesuai minat dan keterampilan.",
    icon: BriefcaseBusiness,
  },
  {
    title: "Lokasi",
    description: "Pertimbangkan jarak, pilihan hybrid, atau kerja jarak jauh.",
    icon: MapPin,
  },
  {
    title: "Durasi",
    description: "Pastikan masa magang cocok dengan rencana sekolah.",
    icon: CalendarDays,
  },
  {
    title: "Jadwal dan uang saku",
    description: "Periksa waktu kerja dan tunjangan yang ditawarkan.",
    icon: Wallet,
  },
];

export default function HeroPreview() {
  return (
    <aside
      aria-label="Panduan memilih lowongan magang"
      className="mx-auto w-full max-w-[410px] lg:mr-0 lg:ml-auto"
    >
      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_24px_60px_-42px_rgba(10,28,19,0.45)]">
        <div className="h-1 bg-forest" aria-hidden="true" />
        <div className="border-b border-ink/5 bg-cream/60 px-6 py-6 sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.14em] text-moss uppercase">
                Sebelum melamar
              </p>
              <h2 className="mt-3 max-w-[18rem] text-[1.65rem] leading-tight font-bold tracking-tight">
                Pilih magang yang cocok untukmu.
              </h2>
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-forest text-white">
              <ClipboardList className="size-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-moss">
            Luangkan waktu untuk memeriksa beberapa hal berikut.
          </p>
        </div>

        <div className="px-6 pb-6 sm:px-8 sm:pb-8">
          <ol className="mt-5">
            {selectionTips.map((tip) => {
              const Icon = tip.icon;

              return (
              <li
                key={tip.title}
                className="grid grid-cols-[36px_1fr] gap-3 border-t border-ink/10 py-4 first:border-t-0"
              >
                <span className="grid size-9 place-items-center rounded-xl bg-cream text-forest">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[13px] font-bold">{tip.title}</h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-moss">
                    {tip.description}
                  </p>
                </div>
              </li>
              );
            })}
          </ol>

          <p className="flex gap-2 border-t border-ink/10 pt-4 text-[11px] leading-relaxed text-moss">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Informasi lengkap tersedia di detail setiap lowongan.
          </p>
        </div>
      </div>
    </aside>
  );
}
