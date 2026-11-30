import { useRef, useState } from "react";
import { CircleAlert, Download, FileCheck2, Loader2, Trash2, Upload } from "lucide-react";
import StatusPill from "../../components/ui/StatusPill";
import { formatUkuranFile, formatWaktu } from "../../lib/format";
import { pesanKesalahan, unduhDokumen, unggahDokumen } from "./api";
import { validasiBerkas } from "./constants";

export default function DokumenCard({ item, dokumen, onChanged, onHapus }) {
  const Icon = item.icon;
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const terunggah = Boolean(dokumen);
  const batasMb = Math.round(item.maxKb / 1024);

  const pilihBerkas = () => {
    setError("");
    inputRef.current?.click();
  };

  const handleBerkas = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const masalah = validasiBerkas(item, file);

    if (masalah) {
      setError(masalah);
      return;
    }

    setError("");
    setUploading(true);
    setProgress(0);

    try {
      await unggahDokumen(item.jenis, file, setProgress);
      onChanged(`${item.label} berhasil diunggah.`);
    } catch (err) {
      setError(await pesanKesalahan(err, `${item.label} gagal diunggah. Coba lagi.`));
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleUnduh = async () => {
    setError("");
    setDownloading(true);

    try {
      await unduhDokumen(item.jenis, dokumen?.nama_file);
    } catch (err) {
      setError(await pesanKesalahan(err, `${item.label} gagal diunduh. Coba lagi.`));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <article className="flex h-full flex-col rounded-[22px] border border-ink/5 bg-white/70 p-5 shadow-[0_18px_40px_-34px_rgba(10,28,19,0.55)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-white">
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
        <StatusPill tone={terunggah ? "success" : "neutral"}>
          {terunggah ? "Terunggah" : "Belum ada"}
        </StatusPill>
      </div>

      <h2 className="mt-4 text-[15px] font-extrabold tracking-tight text-ink">{item.label}</h2>
      <p className="mt-1 text-[12.5px] leading-relaxed text-moss">{item.description}</p>
      <p className="mt-2 text-[11.5px] font-semibold text-moss/80">
        {item.tipe} · maksimal {batasMb} MB
      </p>

      <div className="mt-auto pt-4">
        <input
          ref={inputRef}
          type="file"
          accept={item.accept}
          onChange={handleBerkas}
          aria-label={`Pilih berkas ${item.label}`}
          className="sr-only"
        />

        {uploading ? (
          <div className="rounded-xl border border-ink/5 bg-cream/60 px-3.5 py-3">
            <div className="flex items-center justify-between text-[11.5px] font-bold text-moss">
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Mengunggah...
              </span>
              <span>{progress}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label={`Progres unggah ${item.label}`}
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-cream-deep"
            >
              <span
                className="block h-full rounded-full bg-gradient-to-r from-emerald-600 to-leaf transition-[width] duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : terunggah ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-700/10 bg-emerald-50/60 px-3.5 py-3">
              <FileCheck2 className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-bold text-ink" title={dokumen.nama_file}>
                  {dokumen.nama_file || `Dokumen ${item.label}`}
                </p>
                <p className="mt-0.5 text-[11px] text-moss">
                  {formatUkuranFile(dokumen.ukuran_kb)} · diunggah{" "}
                  {formatWaktu(dokumen.diunggah_pada)}
                </p>
              </div>
            </div>

            

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUnduh}
                disabled={downloading}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-[12px] font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {downloading ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="size-3.5" aria-hidden="true" />
                )}
                {downloading ? "Mengunduh..." : "Unduh"}
              </button>
              <button
                type="button"
                onClick={pilihBerkas}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-4 py-2 text-[12px] font-bold text-moss transition hover:text-ink"
              >
                <Upload className="size-3.5" aria-hidden="true" />
                Ganti
              </button>
              <button
                type="button"
                onClick={() => onHapus(item)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-bold text-red-600 transition hover:bg-red-50"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Hapus
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-ink/10 bg-cream/50 px-4 py-5 text-center">
            <p className="text-[12px] text-moss">Belum ada berkas yang diunggah.</p>
            <button
              type="button"
              onClick={pilihBerkas}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 text-[12px] font-bold text-white transition hover:bg-emerald-800"
            >
              <Upload className="size-3.5" aria-hidden="true" />
              Unggah {item.label}
            </button>
          </div>
        )}

        {error && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-[11.5px] leading-relaxed font-semibold text-red-700 ring-1 ring-red-600/15">
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
      </div>
    </article>
  );
}
