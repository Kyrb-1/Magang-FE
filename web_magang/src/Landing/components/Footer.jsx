import { Briefcase, Camera, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { footerLinks } from "../data";
import Brand from "./Brand";

const socialLinks = [
  { label: "Instagram", href: "#", icon: Camera },
  { label: "LinkedIn", href: "#", icon: Briefcase },
  { label: "Email", href: "mailto:halo@ruangmagang.id", icon: Mail },
];

export default function Footer() {
  return (
    <footer className="border-t border-ink/8 bg-cream">
      <div className="mx-auto w-full max-w-[1180px] px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_2.2fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-[17rem] text-[13px] leading-relaxed text-moss">
              Ruang bagi siswa sekolah Indonesia untuk menemukan magang yang benar-benar memberikan
              pembelajaran. Dibangun bersama lebih dari 60 mentor dari berbagai industri.
            </p>
            <div className="mt-5 flex gap-2">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="grid size-9 place-items-center rounded-full border border-ink/10 bg-white/60 text-moss transition hover:border-emerald-700/30 hover:text-emerald-800"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footerLinks.map((group) => (
              <div key={group.title}>
                <h3 className="text-[11px] font-extrabold tracking-[0.14em] text-ink/50 uppercase">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link}>
                      <Link to="/daftar" className="text-[13px] text-moss transition hover:text-ink">
                        {link}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-ink/8 pt-6 sm:flex-row sm:items-center">
          <p className="text-[11.5px] text-moss/70">
            © 2026 RuangMagang. Seluruh hak cipta dilindungi.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-moss/70">
            <Link to="/daftar" className="hover:text-ink">
              Kebijakan privasi
            </Link>
            <Link to="/daftar" className="hover:text-ink">
              Syarat & ketentuan
            </Link>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-500" /> Semua sistem normal
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
