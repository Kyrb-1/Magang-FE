import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import FieldError from "./FieldError";

export default function PasswordField({ id, label, error, hint, ...inputProps }) {
  const [visible, setVisible] = useState(false);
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
        <LockKeyhole
          className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-moss/70"
          aria-hidden="true"
        />
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`h-12 w-full rounded-2xl border bg-white pr-12 pl-11 text-[14px] text-ink transition placeholder:text-moss/50 focus:outline-none ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
              : "border-ink/12 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          }`}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          aria-controls={id}
          className="absolute top-1/2 right-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-full text-moss transition hover:bg-emerald-50 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-600/40 focus-visible:outline-none"
        >
          {visible ? (
            <EyeOff className="size-[18px]" aria-hidden="true" />
          ) : (
            <Eye className="size-[18px]" aria-hidden="true" />
          )}
        </button>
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
