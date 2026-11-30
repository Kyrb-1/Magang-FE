import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, UserRound } from "lucide-react";
import FieldError from "./FieldError";

export default function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = "Pilih salah satu",
  error,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const generatedId = useId();
  const listId = `${id}-listbox`;
  const labelId = `${generatedId}-label`;
  const errorId = `${id}-error`;
  const selected = options.find((option) => option.value === value) ?? null;
  const selectedIndex = options.findIndex((option) => option.value === value);
  const optionId = (index) => `${listId}-option-${index}`;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const openList = () => {
    setOpen(true);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
  };

  const closeList = ({ restoreFocus = false } = {}) => {
    setOpen(false);
    setActiveIndex(-1);
    if (restoreFocus) buttonRef.current?.focus();
  };

  const selectOption = (index) => {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    closeList({ restoreFocus: true });
  };

  const handleKeyDown = (event) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openList();
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeList({ restoreFocus: true });
      return;
    }

    if (event.key === "Tab") {
      closeList();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % options.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => (current - 1 + options.length) % options.length);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(options.length - 1);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectOption(activeIndex);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <label id={labelId} htmlFor={id} className="text-[12.5px] font-bold text-ink/80">
        {label}
      </label>
      <button
        id={id}
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={`${labelId} ${id}`}
        aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={handleKeyDown}
        className={`mt-1.5 flex h-12 w-full items-center justify-between gap-3 rounded-2xl border bg-white px-4 text-left text-[14px] transition focus:outline-none ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
            : open
              ? "border-emerald-600 ring-4 ring-emerald-600/10"
              : "border-ink/12 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <UserRound className="size-[18px] shrink-0 text-moss/70" aria-hidden="true" />
          <span className={`truncate ${selected ? "text-ink" : "text-moss/60"}`}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-moss transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          className="absolute z-30 mt-2 w-full origin-top animate-dropdown overflow-hidden rounded-2xl border border-ink/10 bg-white p-1.5 shadow-[0_24px_50px_-24px_rgba(6,78,59,0.45)]"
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
                onClick={() => selectOption(index)}
                onPointerEnter={() => setActiveIndex(index)}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2.5 transition ${
                  isActive ? "bg-emerald-50" : "bg-transparent"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[13px] font-bold text-ink">
                    {option.label}
                    {isSelected && (
                      <Check className="size-3.5 text-emerald-700" aria-hidden="true" />
                    )}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] leading-snug text-moss">
                    {option.description}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
