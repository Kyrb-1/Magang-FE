import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import FieldError from "../../Auth/components/FieldError";
import Popover from "./Popover";

function messageFromError(error) {
  return (
    error?.response?.data?.message ??
    error?.message ??
    "Pilihan gagal dimuat. Silakan coba lagi."
  );
}

export default function AutocompleteInput({
  id,
  label,
  value,
  onChange,
  fetchOptions,
  getOptionValue,
  getOptionLabel,
  getOptionDescription,
  error,
  hint,
  placeholder,
  minCharacters = 2,
}) {
  const generatedId = useId();
  const inputRef = useRef(null);
  const [query, setQuery] = useState(value ?? "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [result, setResult] = useState({ query: "", items: [], loading: false, error: "" });
  const listId = `${generatedId}-listbox`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const searchTerm = query.trim();
  const resultIsCurrent = result.query === searchTerm;
  const options = resultIsCurrent ? result.items : [];
  const loading = open && searchTerm.length >= minCharacters && (!resultIsCurrent || result.loading);
  const searchError = resultIsCurrent ? result.error : "";
  const describedBy =
    [error ? errorId : null, hint && !error ? hintId : null]
      .filter(Boolean)
      .join(" ") || undefined;
  const optionId = (index) => `${generatedId}-option-${index}`;

  useEffect(() => {
    if (!open || searchTerm.length < minCharacters) return undefined;

    let active = true;
    const timer = window.setTimeout(async () => {
      setResult({ query: searchTerm, items: [], loading: true, error: "" });

      try {
        const items = await fetchOptions(searchTerm);

        if (active) {
          setResult({ query: searchTerm, items, loading: false, error: "" });
        }
      } catch (caught) {
        if (active) {
          setResult({
            query: searchTerm,
            items: [],
            loading: false,
            error: messageFromError(caught),
          });
        }
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [fetchOptions, minCharacters, open, searchTerm]);

  const closeList = () => {
    setOpen(false);
    setQuery(value ?? "");
    setActiveIndex(-1);
  };

  const selectOption = (option) => {
    const selectedValue = getOptionValue(option);

    onChange(selectedValue);
    setQuery(getOptionLabel(option));
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      closeList();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) =>
        options.length > 0 ? (current < 0 ? 0 : (current + 1) % options.length) : -1,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) =>
        options.length > 0
          ? current < 0
            ? options.length - 1
            : (current - 1 + options.length) % options.length
          : -1,
      );
      return;
    }

    if (event.key === "Tab" && open) {
      closeList();
      return;
    }

    if (event.key === "Enter" && open) {
      event.preventDefault();
      if (options[activeIndex]) selectOption(options[activeIndex]);
    }
  };

  return (
    <div>
      <label htmlFor={id} className="text-[12.5px] font-bold text-ink/80">
        {label}
      </label>

      <div className="relative mt-1.5">
        <input
          id={id}
          ref={inputRef}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={
            open && options[activeIndex] ? optionId(activeIndex) : undefined
          }
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            const nextQuery = event.target.value;
            setQuery(nextQuery);
            setOpen(true);
            setActiveIndex(-1);
            onChange("");
          }}
          onKeyDown={handleKeyDown}
          className={`h-12 w-full rounded-2xl border bg-white px-4 text-[14px] text-ink transition placeholder:text-moss/50 focus:outline-none ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
              : open
                ? "border-emerald-600 ring-4 ring-emerald-600/10"
                : "border-ink/12 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          }`}
        />
        <ChevronDown
          className={`pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-moss transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </div>

      <Popover
        open={open}
        anchorRef={inputRef}
        onClose={closeList}
        matchAnchorWidth
      >
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={id}
          className="max-h-[320px] animate-dropdown overflow-y-auto rounded-2xl border border-ink/10 bg-white p-1.5 shadow-[0_24px_50px_-24px_rgba(6,78,59,0.45)]"
        >
          {searchTerm.length < minCharacters ? (
            <li className="px-3 py-2.5 text-[12px] text-moss">
              Ketik minimal {minCharacters} karakter untuk mencari.
            </li>
          ) : loading ? (
            <li role="status" className="px-3 py-2.5 text-[12px] text-moss">
              Mencari pilihan...
            </li>
          ) : searchError ? (
            <li role="alert" className="px-3 py-2.5 text-[12px] text-red-700">
              {searchError}
            </li>
          ) : options.length === 0 ? (
            <li className="px-3 py-2.5 text-[12px] text-moss">
              Pilihan tidak ditemukan.
            </li>
          ) : (
            options.map((option, index) => {
              const isSelected = getOptionValue(option) === value;
              const isActive = index === activeIndex;

              return (
                <li
                  key={option.id ?? `${getOptionValue(option)}-${index}`}
                  id={optionId(index)}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => selectOption(option)}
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
                      {getOptionLabel(option)}
                      {isSelected && (
                        <Check className="size-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                      )}
                    </span>
                    {getOptionDescription?.(option) && (
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-moss">
                        {getOptionDescription(option)}
                      </span>
                    )}
                  </span>
                </li>
              );
            })
          )}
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
