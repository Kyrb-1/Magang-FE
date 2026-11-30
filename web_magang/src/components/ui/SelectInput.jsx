import { useId } from "react";
import { Check, ChevronDown } from "lucide-react";
import FieldError from "../../Auth/components/FieldError";
import Popover from "./Popover";
import useListbox from "./useListbox";

export default function SelectInput({
  id,
  label,
  value,
  onChange,
  options,
  error,
  hint,
  placeholder = "Pilih salah satu",
}) {
  const generatedId = useId();
  const listId = `${id}-listbox`;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
  const { open, activeIndex, setActiveIndex, triggerRef, closeList, toggleList, selectAt, handleKeyDown } =
    useListbox({ options, value, onChange });
  const selected = options.find((option) => option.value === value) ?? null;
  const optionId = (index) => `${generatedId}-option-${index}`;

  return (
    <div>
      <label htmlFor={id} className="text-[12.5px] font-bold text-ink/80">
        {label}
      </label>

      <button
        id={id}
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onClick={toggleList}
        onKeyDown={handleKeyDown}
        className={`mt-1.5 flex h-12 w-full items-center justify-between gap-3 rounded-2xl border bg-white px-4 text-left text-[14px] transition focus:outline-none ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
            : open
              ? "border-emerald-600 ring-4 ring-emerald-600/10"
              : "border-ink/12 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
        }`}
      >
        <span className={`truncate ${selected ? "text-ink" : "text-moss/50"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-moss transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      <Popover open={open} anchorRef={triggerRef} onClose={closeList} matchAnchorWidth>
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={id}
          className="max-h-[320px] animate-dropdown overflow-y-auto rounded-2xl border border-ink/10 bg-white p-1.5 shadow-[0_24px_50px_-24px_rgba(6,78,59,0.45)]"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;

            return (
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={isSelected}
                onClick={() => selectAt(index)}
                onPointerEnter={() => setActiveIndex(index)}
                className={`flex cursor-pointer items-start justify-between gap-2.5 rounded-xl px-3 py-2.5 transition ${
                  isActive ? "bg-emerald-50" : "bg-transparent"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span
                    className={`flex items-center gap-1.5 text-[13px] ${
                      isSelected ? "font-bold text-emerald-800" : "font-semibold text-ink"
                    }`}
                  >
                    {option.label}
                    {isSelected && (
                      <Check className="size-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                    )}
                  </span>
                  {option.description && (
                    <span className="mt-0.5 block text-[11.5px] leading-snug text-moss">
                      {option.description}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </Popover>

      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-[11.5px] leading-relaxed text-moss">
          {hint}
        </p>
      )}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
