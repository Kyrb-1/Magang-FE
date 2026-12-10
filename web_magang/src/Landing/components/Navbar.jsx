import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import ThemeToggle from "../../components/layout/ThemeToggle";
import { navLinks } from "../data";
import Brand from "./Brand";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("");

  useEffect(() => {
    const sections = navLinks
      .map((link) => document.querySelector(link.href))
      .filter(Boolean)
      .sort((first, second) =>
        first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );

    if (sections.length === 0) return undefined;

    const sinkronkanAktif = () => {
      let current = "";
      const batas = 140;

      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= batas) {
          current = `#${section.id}`;
        }
      });

      const diDasar =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;

      if (diDasar) {
        current = `#${sections[sections.length - 1].id}`;
      }

      setActiveHref(current);
    };

    sinkronkanAktif();
    window.addEventListener("scroll", sinkronkanAktif, { passive: true });
    window.addEventListener("resize", sinkronkanAktif);

    return () => {
      window.removeEventListener("scroll", sinkronkanAktif);
      window.removeEventListener("resize", sinkronkanAktif);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50">
      <div className="border-b border-ink/10 bg-cream">
        <div className="mx-auto flex h-[72px] w-full max-w-[1180px] items-center justify-between gap-4 px-5 sm:px-8">
          <Brand />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
            {navLinks.map((link) => {
              const aktif = activeHref === link.href;

              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setActiveHref(link.href)}
                  aria-current={aktif ? "location" : undefined}
                  className={`rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf/40 ${
                    aktif
                      ? "bg-sprout/60 text-forest ring-1 ring-leaf/20"
                      : "text-moss hover:-translate-y-px hover:bg-sprout/50 hover:text-forest hover:ring-1 hover:ring-leaf/15"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            <Link
              to="/masuk"
              className="rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold text-moss transition-all duration-200 hover:-translate-y-px hover:bg-sprout/50 hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf/40"
            >
              Masuk
            </Link>
            <Link
              to="/daftar"
              className="group inline-flex items-center gap-1.5 rounded-lg bg-forest px-4 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-emerald-900"
            >
              Daftar gratis
              <ArrowRight
                className="size-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((current) => !current)}
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
              className="grid size-10 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink transition duration-200 active:scale-95"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      <div
        inert={!menuOpen}
        aria-hidden={!menuOpen}
        className={`grid overflow-hidden border-b border-ink/10 bg-cream transition-all duration-300 ease-out lg:hidden ${
          menuOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0">
          <div className="px-5 pt-2 pb-6">
            <nav className="flex flex-col" aria-label="Navigasi seluler">
              {navLinks.map((link) => {
                const aktif = activeHref === link.href;

                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      setActiveHref(link.href);
                      setMenuOpen(false);
                    }}
                    aria-current={aktif ? "location" : undefined}
                    className={`rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf/40 ${
                      aktif
                        ? "bg-sprout/60 text-forest ring-1 ring-leaf/20"
                        : "text-ink hover:bg-sprout/50 hover:text-forest"
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            <Link
              to="/masuk"
              onClick={() => setMenuOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-ink/10 bg-white/70 px-4 py-3 text-sm font-bold text-ink transition-colors duration-200 hover:border-leaf/20 hover:bg-sprout/50 hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf/40"
            >
              Masuk ke akun
            </Link>
            <Link
              to="/daftar"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-forest px-4 py-3 text-sm font-bold text-white"
            >
              Daftar gratis
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
