import { useId } from "react";
import { Check, ChevronDown } from "lucide-react";
import Popover from "./Popover";
import useListbox from "./useListbox";

export default function SelectMenu({
  value,
  onChange,
  options,
  ariaLabel,
  placeholder = "Pilih",
  className = "",
  align = "start",
  disabled = false,
}) {
  const generatedId = useId();
  const listId = `${generatedId}-listbox`;
  const { open, activeIndex, setActiveIndex, triggerRef, closeList, toggleList, selectAt, handleKeyDown } =
    useListbox({ options, value, onChange });
  const selected = options.find((option) => option.value === value) ?? null;
  const optionId = (index) => `${listId}-option-${index}`;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        onClick={toggleList}
        onKeyDown={handleKeyDown}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-full border bg-white px-4 text-left text-[13px] transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
          open
            ? "border-emerald-600 ring-4 ring-emerald-600/10"
            : "border-ink/10 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
        } ${className}`}
      >
        <span className={`truncate ${selected ? "text-ink" : "text-moss/60"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-moss transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      <Popover
        open={open}
        anchorRef={triggerRef}
        onClose={closeList}
        align={align}
        matchAnchorWidth
      >
        <ul
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          className="max-h-[320px] animate-dropdown overflow-y-auto rounded-2xl border border-ink/10 bg-white p-1.5 shadow-[0_24px_50px_-24px_rgba(6,78,59,0.45)]"
        >
          {options.length === 0 && (
            <li className="px-3 py-2.5 text-[12.5px] text-moss">Tidak ada pilihan</li>
          )}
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
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-[13px] transition ${
                  isActive ? "bg-emerald-50" : "bg-transparent"
                }`}
              >
                <span
                  className={`truncate ${isSelected ? "font-bold text-emerald-800" : "text-ink"}`}
                >
                  {option.label}
                </span>
                {isSelected && <Check className="size-3.5 shrink-0 text-emerald-700" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      </Popover>
    </>
  );
}
