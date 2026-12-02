import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import ThemeToggle from "../../components/layout/ThemeToggle";
import { navLinks } from "../data";
import Brand from "./Brand";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      <div className="border-b border-ink/10 bg-cream">
        <div className="mx-auto flex h-[72px] w-full max-w-[1180px] items-center justify-between gap-4 px-5 sm:px-8">
          <Brand />

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navigasi utama">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-2 text-[13.5px] font-semibold text-moss transition hover:bg-white hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            <Link
              to="/masuk"
              className="rounded-full px-3.5 py-2 text-[13.5px] font-semibold text-moss transition hover:text-ink"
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
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-semibold text-ink transition hover:bg-white"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <Link
              to="/masuk"
              onClick={() => setMenuOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-white/70 px-4 py-3 text-sm font-bold text-ink"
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
