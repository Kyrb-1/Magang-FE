import { Download, Eye, FileText, Loader2 } from "lucide-react";
import StatusPill from "../../components/ui/StatusPill";
import { formatWaktu } from "../../lib/format";
import { readStatusDokumen } from "../verifikasi/constants";

function catatanStyle(status) {
  if (status === "ditolak") return "bg-red-50 text-red-800 ring-red-600/15";
  if (status === "diterima") return "bg-emerald-50 text-emerald-900 ring-emerald-700/15";

  return "bg-amber-50 text-amber-900 ring-amber-700/15";
}

export default function DokumenKonfirmasiCard({
  dokumen,
  downloading = false,
  onLihat,
  onUnduh,
}) {
  const status = readStatusDokumen(dokumen);
  const ada = Boolean(dokumen.ada);
  const diterima = dokumen.status === "diterima";

  return (
    <article className="rounded-2xl border border-ink/5 bg-white/70 p-4">
      <div className="flex items-start gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl ${
            diterima
              ? "bg-gradient-to-br from-emerald-600 to-leaf text-white"
              : ada
                ? "bg-cream-deep text-moss"
                : "bg-cream-deep/70 text-moss/70"
          }`}
        >
          <FileText className="size-[18px]" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[13px] font-extrabold text-ink">{dokumen.label}</h3>
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ring-1 ${
                dokumen.wajib
                  ? "bg-emerald-50 text-emerald-800 ring-emerald-700/15"
                  : "bg-ink/5 text-moss ring-ink/10"
              }`}
            >
              {dokumen.wajib ? "Wajib" : "Opsional"}
            </span>
          </div>

          {dokumen.diverifikasi_pada && (
            <p className="mt-1 text-[11px] font-semibold text-moss/70">
              Diperiksa {formatWaktu(dokumen.diverifikasi_pada)}
            </p>
          )}

          {dokumen.catatan && (
            <div className={`mt-2 rounded-xl px-3 py-2 ring-1 ${catatanStyle(dokumen.status)}`}>
              <p className="text-[10.5px] font-bold tracking-wide uppercase opacity-70">
                Catatan verifikasi
              </p>
              <p className="mt-0.5 text-[12px] leading-relaxed font-semibold">{dokumen.catatan}</p>
            </div>
          )}

          {!ada && (
            <p className="mt-2 text-[12px] leading-relaxed text-moss">
              Pelamar belum mengunggah dokumen ini.
            </p>
          )}
        </div>
      </div>

      {ada && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-ink/5 pt-3">
          <button
            type="button"
            onClick={() => onLihat(dokumen)}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-2 text-[11.5px] font-bold text-moss transition hover:text-ink"
          >
            <Eye className="size-3.5" aria-hidden="true" />
            Lihat
          </button>

          <button
            type="button"
            onClick={() => onUnduh(dokumen)}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-2 text-[11.5px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            {downloading ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="size-3.5" aria-hidden="true" />
            )}
            {downloading ? "Mengunduh..." : "Unduh"}
          </button>
        </div>
      )}
    </article>
  );
}
