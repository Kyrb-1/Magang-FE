import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import FieldError from "../../Auth/components/FieldError";
import Popover from "./Popover";

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

const displayFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function parseDate(value) {
  const match = ISO_PATTERN.exec(String(value ?? "").trim());

  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(0);
  date.setFullYear(year, month, day);
  date.setHours(0, 0, 0, 0);

  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function timeOf(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function sameDay(first, second) {
  return Boolean(first && second) && timeOf(first) === timeOf(second);
}

function isDisabledDate(date, minDate, maxDate) {
  const time = timeOf(date);

  if (minDate && time < timeOf(minDate)) return true;
  if (maxDate && time > timeOf(maxDate)) return true;

  return false;
}

export default function DatePicker({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  min,
  max,
  placeholder = "Pilih tanggal",
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("day");
  const [viewDate, setViewDate] = useState(() => {
    const initial = parseDate(value) ?? new Date();
    return new Date(initial.getFullYear(), initial.getMonth(), 1);
  });
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);

  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;

  const selectedDate = parseDate(value);
  const minDate = parseDate(min);
  const maxDate = parseDate(max);
  const today = new Date();

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - firstWeekday);
  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index,
    );

    return { date, outside: date.getMonth() !== month };
  });
  const yearRangeStart = Math.floor(year / 10) * 10 - 1;
  const years = Array.from({ length: 12 }, (_, index) => yearRangeStart + index);

  const closePicker = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open || mode !== "day") return;

    const target = dialogRef.current?.querySelector("[data-day-focus='true']");
    target?.focus({ preventScroll: true });
  }, [open, mode, month, year]);

  const openPicker = () => {
    const base = parseDate(value) ?? new Date();
    setViewDate(new Date(base.getFullYear(), base.getMonth(), 1));
    setMode("day");
    setOpen(true);
  };

  const togglePicker = () => {
    if (disabled) return;

    if (open) {
      closePicker();
    } else {
      openPicker();
    }
  };

  const selectDate = (date) => {
    if (isDisabledDate(date, minDate, maxDate)) return;

    onChange(toISODate(date));
    closePicker();
    triggerRef.current?.focus();
  };

  const shiftView = (direction) => {
    if (mode === "year") {
      setViewDate(new Date(year + direction * 10, month, 1));
      return;
    }

    if (mode === "month") {
      setViewDate(new Date(year + direction, month, 1));
      return;
    }

    setViewDate(new Date(year, month + direction, 1));
  };

  const handleTitleClick = () => {
    if (mode === "day") {
      setMode("month");
      return;
    }

    if (mode === "month") {
      setMode("year");
    }
  };

  const handleTriggerKeyDown = (event) => {
    if (open && event.key === "Escape") {
      event.preventDefault();
      closePicker();
      triggerRef.current?.focus();
      return;
    }

    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      openPicker();
    }
  };

  const handlePanelKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closePicker();
      triggerRef.current?.focus();
    }
  };

  const headerLabel =
    mode === "day"
      ? `${MONTHS[month]} ${year}`
      : mode === "month"
        ? String(year)
        : `${yearRangeStart} - ${yearRangeStart + 11}`;
  const todayDisabled = isDisabledDate(today, minDate, maxDate);

  return (
    <div>
      <label htmlFor={id} className="text-[12.5px] font-bold text-ink/80">
        {label}
      </label>

      <button
        id={id}
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onClick={togglePicker}
        onKeyDown={handleTriggerKeyDown}
        className={`mt-1.5 flex h-12 w-full items-center gap-3 rounded-2xl border bg-white px-4 text-left text-[14px] transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
            : open
              ? "border-emerald-600 ring-4 ring-emerald-600/10"
              : "border-ink/12 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
        }`}
      >
        <CalendarDays className="size-[18px] shrink-0 text-moss/70" aria-hidden="true" />
        <span className={`flex-1 truncate ${selectedDate ? "text-ink" : "text-moss/50"}`}>
          {selectedDate ? displayFormatter.format(selectedDate) : placeholder}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-moss transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      <Popover open={open} anchorRef={triggerRef} onClose={closePicker} width={326}>
        <div
          ref={dialogRef}
          role="dialog"
          aria-label={`Pilih ${String(label ?? "tanggal").toLowerCase()}`}
          onKeyDown={handlePanelKeyDown}
          className="animate-dropdown max-h-[80vh] overflow-y-auto rounded-2xl border border-ink/10 bg-white p-3 shadow-[0_24px_50px_-24px_rgba(6,78,59,0.45)]"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => shiftView(-1)}
              aria-label="Periode sebelumnya"
              className="grid size-8 place-items-center rounded-full text-moss transition hover:bg-cream hover:text-ink"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleTitleClick}
              aria-label="Ubah bulan dan tahun"
              className="rounded-full px-3 py-1.5 text-[12.5px] font-bold text-ink transition hover:bg-cream"
            >
              {headerLabel}
            </button>
            <button
              type="button"
              onClick={() => shiftView(1)}
              aria-label="Periode berikutnya"
              className="grid size-8 place-items-center rounded-full text-moss transition hover:bg-cream hover:text-ink"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>

          {mode === "day" && (
            <>
              <div className="mt-2 grid grid-cols-7 gap-1">
                {WEEKDAYS.map((day) => (
                  <span
                    key={day}
                    className="py-1 text-center text-[10.5px] font-bold tracking-wide text-moss/70"
                  >
                    {day}
                  </span>
                ))}
              </div>

              <div className="mt-1 grid grid-cols-7 gap-1">
                {days.map(({ date, outside }) => {
                  const disabledDay = isDisabledDate(date, minDate, maxDate);
                  const isSelected = sameDay(date, selectedDate);
                  const isToday = sameDay(date, today);

                  return (
                    <button
                      key={toISODate(date)}
                      type="button"
                      disabled={disabledDay}
                      onClick={() => selectDate(date)}
                      aria-pressed={isSelected}
                      aria-current={isToday ? "date" : undefined}
                      data-day-focus={
                        isSelected || (!selectedDate && isToday) ? "true" : undefined
                      }
                      className={`grid h-9 w-full place-items-center rounded-xl text-[12.5px] font-semibold transition ${
                        disabledDay
                          ? "cursor-not-allowed text-moss/30"
                          : isSelected
                            ? "bg-emerald-600 text-white shadow-[0_6px_14px_-6px_rgba(5,150,105,0.8)]"
                            : outside
                              ? "text-moss/35 hover:bg-cream"
                              : "text-ink hover:bg-emerald-50"
                      } ${isToday && !isSelected ? "ring-1 ring-emerald-600/40" : ""}`}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {mode === "month" && (
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {MONTHS.map((name, index) => {
                const isSelectedMonth =
                  selectedDate &&
                  selectedDate.getFullYear() === year &&
                  selectedDate.getMonth() === index;
                const isViewMonth = month === index;

                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      setViewDate(new Date(year, index, 1));
                      setMode("day");
                    }}
                    aria-pressed={Boolean(isSelectedMonth)}
                    className={`rounded-xl px-2 py-2 text-[12px] font-semibold transition ${
                      isSelectedMonth
                        ? "bg-emerald-600 text-white"
                        : isViewMonth
                          ? "bg-emerald-50 text-emerald-800"
                          : "text-ink hover:bg-cream"
                    }`}
                  >
                    {name.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          )}

          {mode === "year" && (
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {years.map((item) => {
                const isSelectedYear = selectedDate && selectedDate.getFullYear() === item;

                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setViewDate(new Date(item, month, 1));
                      setMode("month");
                    }}
                    aria-pressed={Boolean(isSelectedYear)}
                    className={`rounded-xl px-2 py-2 text-[12px] font-semibold transition ${
                      isSelectedYear
                        ? "bg-emerald-600 text-white"
                        : item === year
                          ? "bg-emerald-50 text-emerald-800"
                          : "text-ink hover:bg-cream"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-ink/5 pt-2.5">
            <button
              type="button"
              onClick={() => selectDate(today)}
              disabled={todayDisabled}
              className="rounded-full px-2.5 py-1.5 text-[11.5px] font-bold text-emerald-800 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:text-moss/40"
            >
              Hari ini
            </button>
            <button
              type="button"
              onClick={closePicker}
              className="rounded-full px-2.5 py-1.5 text-[11.5px] font-bold text-moss transition hover:bg-cream hover:text-ink"
            >
              Tutup
            </button>
          </div>
        </div>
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
