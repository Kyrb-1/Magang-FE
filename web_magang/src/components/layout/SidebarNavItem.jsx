import { Link } from "react-router-dom";

const ITEM_BASE =
  "group relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-3 text-[13.5px] font-semibold transition-colors duration-200";

function ActiveAccent({ active }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-1 left-0 w-[2.5px] rounded-full bg-gradient-to-b from-amber-200 via-amber-50 to-slate-300 shadow-[0_0_10px_rgba(252,211,77,0.45)] transition-opacity duration-300 ${
        active ? "opacity-100" : "opacity-0 group-hover:opacity-60 group-focus-visible:opacity-100"
      }`}
    />
  );
}

export default function SidebarNavItem({
  to,
  icon: Icon,
  label,
  active = false,
  onClick,
  badge,
  title,
  disabled = false,
}) {
  if (!to || disabled) {
    return (
      <span
        aria-disabled="true"
        title={title}
        className={`${ITEM_BASE} cursor-not-allowed text-emerald-100/35`}
      >
        <Icon className="size-[18px] shrink-0" aria-hidden="true" />
        <span className="truncate">{label}</span>
        {badge ? (
          <span className="ml-auto rounded-full bg-emerald-100/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-emerald-100/50 uppercase">
            {badge}
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`${ITEM_BASE} ${
        active
          ? "bg-white/12 text-white ring-1 ring-white/10"
          : "text-emerald-50/75 hover:bg-white/6 hover:text-white"
      }`}
    >
      <ActiveAccent active={active} />
      <Icon
        className={`size-[18px] shrink-0 ${active ? "text-white" : "text-emerald-300"}`}
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
    </Link>
  );
}
