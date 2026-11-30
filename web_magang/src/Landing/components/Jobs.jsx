import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import useSession from "../../hooks/useSession";
import { jobCategories, jobs } from "../data";
import Eyebrow from "./Eyebrow";
import JobCard from "./JobCard";
import Reveal from "./Reveal";

const ALL_CATEGORIES = "Semua";

const ctaLinkClass =
  "group inline-flex items-center gap-2 text-[13.5px] font-bold text-emerald-800";

const ctaBadgeClass =
  "grid size-8 place-items-center rounded-full bg-emerald-50 ring-1 ring-emerald-700/10 transition group-hover:bg-emerald-100";

const inlineActionClass =
  "font-semibold text-emerald-800 underline decoration-emerald-700/30 underline-offset-4 hover:decoration-emerald-700";

export default function Jobs() {
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORIES);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const session = useSession();
  const isAuthenticated = Boolean(session);

  const scrollToJobs = () => {
    document
      .getElementById("lowongan-grid")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleSavedJob = (jobId) =>
    setSavedJobIds((current) =>
      current.includes(jobId) ? current.filter((id) => id !== jobId) : [...current, jobId],
    );

  const visibleJobs =
    activeCategory === ALL_CATEGORIES
      ? jobs
      : jobs.filter((job) => job.category === activeCategory);

  return (
    <section id="lowongan" className="relative border-y border-ink/5 bg-[#fbfcf7] py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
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

          <Reveal delay={80}>
            {isAuthenticated ? (
              <button type="button" onClick={scrollToJobs} className={ctaLinkClass}>
                Lihat lowongan
                <span className={ctaBadgeClass}>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </span>
              </button>
            ) : (
              <Link to="/daftar" className={ctaLinkClass}>
                Lihat semua 240 lowongan
                <span className={ctaBadgeClass}>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            )}
          </Reveal>
        </div>

        <Reveal delay={60}>
          <div
            className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1"
            role="group"
            aria-label="Filter kategori lowongan"
          >
            {jobCategories.map((category) => (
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
          {visibleJobs.map((job, index) => (
            <Reveal key={job.id} delay={index * 50}>
              <JobCard
                job={job}
                saved={savedJobIds.includes(job.id)}
                onToggleSave={toggleSavedJob}
                canRegister={!isAuthenticated}
              />
            </Reveal>
          ))}
        </div>

        <Reveal delay={80}>
          <p className="mt-6 text-center text-xs text-moss/70">
            Menampilkan {visibleJobs.length} dari 240 lowongan aktif.{" "}
            {isAuthenticated ? (
              <button type="button" onClick={scrollToJobs} className={inlineActionClass}>
                Lihat lowongan
              </button>
            ) : (
              <Link to="/daftar" className={inlineActionClass}>
                Daftar untuk melihat seluruh lowongan
              </Link>
            )}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
