import { useMemo, useState } from "react";
import { CircleAlert } from "lucide-react";
import useApiResource from "../../hooks/useApiResource";
import { normalisasiLowonganLamaran } from "../../Peserta/lamaran/lowongan";
import { statusLowongan } from "../../Peserta/lowongan/status";
import { listLowonganPublik } from "../api";
import Eyebrow from "./Eyebrow";
import JobCard from "./JobCard";
import Reveal from "./Reveal";

const ALL_CATEGORIES = "Semua";
const fetchLowongan = () => listLowonganPublik();

function CardSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="h-[280px] animate-pulse rounded-2xl bg-white/70" />
      ))}
    </div>
  );
}

export default function Jobs() {
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORIES);
  const { data, loading, error, reload } = useApiResource(fetchLowongan, {
    key: "landing:lowongan-publik",
  });
  const items = useMemo(
    () => (data ?? []).map(normalisasiLowonganLamaran),
    [data],
  );

  const categories = useMemo(() => {
    const bidang = [
      ...new Set(items.map((lowongan) => lowongan.bidang || "Umum")),
    ].sort(
      (a, b) => a.localeCompare(b, "id"),
    );

    return [ALL_CATEGORIES, ...bidang];
  }, [items]);

  const visibleJobs = useMemo(() => {
    return items
      .filter(
        (lowongan) =>
          activeCategory === ALL_CATEGORIES ||
          (lowongan.bidang || "Umum") === activeCategory,
      )
      .sort((a, b) => {
        const statusOrder =
          Number(statusLowongan(a) !== "aktif") - Number(statusLowongan(b) !== "aktif");

        if (statusOrder !== 0) return statusOrder;

        return (a.batas_pendaftaran ?? "9999-12-31").localeCompare(
          b.batas_pendaftaran ?? "9999-12-31",
        );
      });
  }, [items, activeCategory]);

  return (
    <section id="lowongan" className="relative border-y border-ink/5 bg-[#fbfcf7] py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
        <div>
          <Reveal>
            <Eyebrow>Lowongan pilihan</Eyebrow>
            <h2 className="mt-5 text-[2rem] leading-[1.06] font-extrabold tracking-[-0.03em] sm:text-[2.6rem]">
              Sedang dibuka minggu ini.
            </h2>
            <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-moss">
              Dikurasi langsung oleh tim kami. Seluruh perusahaan telah diverifikasi memiliki program
              mentoring yang berjalan.
            </p>
          </Reveal>
        </div>

        <Reveal delay={60}>
          <div
            className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1"
            role="group"
            aria-label="Filter kategori lowongan"
          >
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
                className={`shrink-0 rounded-full px-4 py-2 text-[12.5px] font-bold transition ${
                  activeCategory === category
                    ? "bg-ink text-cream shadow-[0_10px_20px_-14px_rgba(10,28,19,0.8)]"
                    : "bg-white text-moss ring-1 ring-ink/10 hover:text-ink"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </Reveal>

        <div
          id="lowongan-grid"
          className="mt-5 grid scroll-mt-24 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {loading ? (
            <div className="sm:col-span-2 lg:col-span-3">
              <CardSkeleton />
            </div>
          ) : error ? (
            <div className="sm:col-span-2 lg:col-span-3 rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
              <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
              <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">
                Lowongan gagal dimuat
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">
                Periksa koneksi ke server lalu coba lagi.
              </p>
              <button
                type="button"
                onClick={reload}
                className="mt-3 rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
              >
                Coba lagi
              </button>
            </div>
          ) : visibleJobs.length === 0 ? (
            <p className="sm:col-span-2 lg:col-span-3 rounded-2xl border border-ink/10 bg-white/70 px-5 py-8 text-center text-[13px] text-moss">
              Belum ada lowongan untuk kategori ini.
            </p>
          ) : (
            visibleJobs.map((lowongan, index) => (
              <Reveal key={lowongan.id} delay={index * 50}>
                <JobCard lowongan={lowongan} />
              </Reveal>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
