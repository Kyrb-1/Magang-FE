import { useRef } from "react";
import { CircleAlert, FileCheck2, Trash2, Upload } from "lucide-react";
import { formatUkuranFile } from "../../lib/format";

export default function DokumenField({
  item,
  file,
  storedDocument,
  useStoredDocument,
  error,
  disabled,
  onSelect,
  onClear,
  onToggleStored,
}) {
  const inputRef = useRef(null);
  const Icon = item.icon;

  const bukaPemilih = () => {
    if (disabled) return;

    inputRef.current?.click();
  };

  const handleChange = (event) => {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = "";

    if (selected) onSelect(selected);
  };

  return (
    <div
      className={`rounded-2xl border bg-white/70 p-4 ${
        error ? "border-red-600/30" : "border-ink/10"
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cream text-moss ring-1 ring-ink/5">
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] font-extrabold text-ink">{item.label}</p>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                item.wajib
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-700/15"
                  : "bg-ink/5 text-moss ring-1 ring-ink/10"
              }`}
            >
              {item.wajib ? "Wajib" : "Opsional"}
            </span>
          </div>
          <p className="mt-1 text-[11.5px] leading-relaxed text-moss">{item.description}</p>
          <p className="mt-1 text-[11px] font-semibold text-moss/80">
            {item.formatLabel} · maksimal {item.maksMb} MB
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={item.accept}
        onChange={handleChange}
        disabled={disabled}
        aria-label={`Pilih berkas ${item.label}`}
        className="sr-only"
      />

      {file ? (
        <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-emerald-700/10 bg-emerald-50/60 px-3 py-2.5">
          <FileCheck2 className="size-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-bold text-ink" title={file.name}>
              {file.name}
            </p>
            <p className="text-[10.5px] text-moss">{formatUkuranFile(file.size / 1024)}</p>
          </div>
          <button
            type="button"
            onClick={bukaPemilih}
            disabled={disabled}
            className="rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[11px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            Ganti
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            aria-label={`Hapus ${item.label}`}
            className="grid size-8 place-items-center rounded-full text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : storedDocument && useStoredDocument ? (
        <div className="mt-3 flex flex-wrap items-center gap-2.5 rounded-xl border border-emerald-700/10 bg-emerald-50/60 px-3 py-2.5">
          <FileCheck2 className="size-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-bold text-ink" title={storedDocument.nama_file}>
              {storedDocument.nama_file || `Dokumen ${item.label}`}
            </p>
            <p className="text-[10.5px] text-moss">
              Dokumen tersimpan · akan dilampirkan saat lamaran dikirim
            </p>
          </div>
          <button
            type="button"
            onClick={bukaPemilih}
            disabled={disabled}
            className="rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[11px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            Ganti
          </button>
          <button
            type="button"
            onClick={onToggleStored}
            disabled={disabled}
            className="rounded-full px-3 py-1.5 text-[11px] font-bold text-moss transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            Jangan sertakan
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <button
            type="button"
            onClick={bukaPemilih}
            disabled={disabled}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-ink/15 bg-cream/40 px-4 py-3 text-[12px] font-bold text-moss transition hover:border-leaf/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload className="size-3.5" aria-hidden="true" />
            Pilih berkas {item.label.toLowerCase()}
          </button>
          {storedDocument && (
            <button
              type="button"
              onClick={onToggleStored}
              disabled={disabled}
              className="w-full rounded-xl px-3 py-2 text-[11px] font-bold text-moss transition hover:bg-cream/60 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Gunakan {storedDocument.nama_file || `dokumen ${item.label}`} tersimpan
            </button>
          )}
        </div>
      )}

      {error && (
        <p className="mt-2 flex items-start gap-1.5 text-[11.5px] font-semibold text-red-600">
          <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
