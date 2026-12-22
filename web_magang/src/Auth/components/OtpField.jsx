import FieldError from "./FieldError";

export default function OtpField({ id, label, value, onChange, error, hint, autoFocus }) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="text-[12.5px] font-bold text-ink/80">
        {label}
      </label>
      <div
        className={`relative mt-2 rounded-2xl focus-within:ring-4 ${
          error ? "focus-within:ring-red-500/10" : "focus-within:ring-emerald-600/10"
        }`}
      >
        <div aria-hidden="true" className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }, (_, index) => {
            const filled = Boolean(value[index]);
            const active = index === value.length && value.length < 6;

            return (
              <span
                key={index}
                className={`grid h-14 min-w-0 place-items-center rounded-xl border text-xl font-bold tabular-nums text-ink transition ${
                  error
                    ? "border-red-400 bg-white"
                    : active
                      ? "border-emerald-600 bg-white"
                      : filled
                        ? "border-emerald-700/20 bg-emerald-50"
                        : "border-ink/12 bg-white"
                }`}
              >
                {value[index] ?? ""}
              </span>
            );
          })}
        </div>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus={autoFocus}
          maxLength={6}
          pattern="[0-9]*"
          spellCheck={false}
          aria-label={label}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="absolute inset-0 z-10 h-full w-full cursor-text rounded-2xl opacity-0 focus:outline-none"
          value={value}
          onChange={onChange}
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
