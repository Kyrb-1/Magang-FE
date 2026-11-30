import FieldError from "../../Auth/components/FieldError";

export default function TextAreaField({ id, label, error, hint, ...textAreaProps }) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="text-[12.5px] font-bold text-ink/80">
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`mt-1.5 w-full resize-y rounded-2xl border bg-white px-4 py-3 text-[14px] text-ink transition placeholder:text-moss/50 focus:outline-none ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
            : "border-ink/12 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
        }`}
        {...textAreaProps}
      />
      {hint && !error && <p className="mt-1.5 text-[11.5px] leading-relaxed text-moss">{hint}</p>}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
