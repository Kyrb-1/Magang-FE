import FieldError from "./FieldError";

export default function TextField({ id, label, icon: Icon, error, hint, ...inputProps }) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="text-[12.5px] font-bold text-ink/80">
        {label}
      </label>
      <div className="relative mt-1.5">
        {Icon && (
          <Icon
            className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-moss/70"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`h-12 w-full rounded-2xl border bg-white pr-4 text-[14px] text-ink transition placeholder:text-moss/50 focus:outline-none ${
            Icon ? "pl-11" : "pl-4"
          } ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
              : "border-ink/12 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          }`}
          {...inputProps}
        />
      </div>
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-[11.5px] leading-relaxed text-moss">
          {hint}
        </p>
      )}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
