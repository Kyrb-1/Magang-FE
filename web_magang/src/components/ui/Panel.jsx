import { Link } from "react-router-dom";

export default function Panel({
  title,
  description,
  action,
  children,
  className = "",
  to,
  linkLabel,
}) {
  const isLink = Boolean(to);

  return (
    <section
      className={`rounded-2xl border border-ink/10 bg-white p-5 sm:p-6 ${
        isLink
          ? "group relative cursor-pointer transition duration-200 hover:-translate-y-1 hover:border-leaf/40 motion-reduce:transform-none"
          : ""
      } ${className}`}
    >
      {isLink && (
        <Link
          to={to}
          aria-label={linkLabel ?? `Buka ${title ?? "halaman"}`}
          className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        />
      )}

      <div className={isLink ? "pointer-events-none relative z-10" : ""}>
        {(title || action) && (
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-extrabold tracking-tight text-ink">{title}</h2>
              {description && (
                <p className="mt-1 text-[12.5px] leading-relaxed text-moss">{description}</p>
              )}
            </div>
            {action && (
              <div className={isLink ? "pointer-events-auto relative z-20" : ""}>{action}</div>
            )}
          </div>
        )}

        <div className={title ? "mt-5" : ""}>{children}</div>
      </div>
    </section>
  );
}
