import { Sprout } from "lucide-react";
import { Link } from "react-router-dom";

function BrandMark({ accentClass }) {
  return (
    <>
      <span className="grid size-9 place-items-center rounded-lg bg-forest text-white">
        <Sprout className="size-[18px]" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="text-[17px] font-extrabold tracking-tight">
        ruang<span className={accentClass}>magang</span>
      </span>
    </>
  );
}

function BrandMarkCompact({ accentClass }) {
  return (
    <>
      <span className="grid size-9 place-items-center rounded-lg bg-forest text-white">
        <Sprout className="size-[18px]" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="hidden text-[17px] font-extrabold tracking-tight sm:inline">
        ruang<span className={accentClass}>magang</span>
      </span>
    </>
  );
}

export default function Brand({ className = "", to, tone = "dark", compact = false }) {
  const baseClass = `flex items-center gap-2.5 ${tone === "light" ? "text-cream" : "text-ink"} ${className}`;
  const accentClass = tone === "light" ? "text-lime-300" : "text-leaf";
  const Mark = compact ? BrandMarkCompact : BrandMark;

  if (to) {
    return (
      <Link to={to} aria-label="RuangMagang, ke beranda" className={baseClass}>
        <Mark accentClass={accentClass} />
      </Link>
    );
  }

  return (
    <a href="#atas" aria-label="RuangMagang, ke beranda" className={baseClass}>
      <Mark accentClass={accentClass} />
    </a>
  );
}
