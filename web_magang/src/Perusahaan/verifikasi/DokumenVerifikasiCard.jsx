import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import StatusPill from "../../components/ui/StatusPill";
import { formatWaktu } from "../../lib/format";
import { readStatusDokumen } from "./constants";

function catatanStyle(status) {
  if (status === "ditolak") return "bg-red-50 text-red-800 ring-red-600/15";
  if (status === "diterima") return "bg-emerald-50 text-emerald-900 ring-emerald-700/15";

  return "bg-amber-50 text-amber-900 ring-amber-700/15";
}

export default function DokumenVerifikasiCard({
  dokumen,
  disabled = false,
  pendingAction = "",
  downloading = false,
  onLihat,
  onUnduh,
  onTerima,
  onMintaPerbaikan,
  onTolak,
}) {
  const status = readStatusDokumen(dokumen);
  const ada = Boolean(dokumen.ada);
  const sibuk = Boolean(pendingAction);
  const kunci = (aksi) => `${dokumen.jenis}:${aksi}`;
  const proses = (aksi) => pendingAction === kunci(aksi);
  const terkunci = disabled || sibuk || !ada;

  return (
    <article className="rounded-2xl border border-ink/5 bg-white/70 p-4">
      <div className="flex items-start gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl ${
            ada
              ? "bg-gradient-to-br from-emerald-600 to-leaf text-white"
              : "bg-cream-deep text-moss"
          }`}
        >
          <FileText className="size-[18px]" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[13px] font-extrabold text-ink">{dokumen.label}</h3>
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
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
            disabled={downloading || sibuk}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-2 text-[11.5px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            {downloading ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="size-3.5" aria-hidden="true" />
            )}
            {downloading ? "Mengunduh..." : "Unduh"}
          </button>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onTerima(dokumen)}
              disabled={terkunci || dokumen.status === "diterima"}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-2 text-[11.5px] font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {proses("diterima") ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
              )}
              Terima
            </button>

            <button
              type="button"
              onClick={() => onMintaPerbaikan(dokumen)}
              disabled={terkunci}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-700/20 bg-amber-50 px-3.5 py-2 text-[11.5px] font-bold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Minta perbaikan
            </button>

            <button
              type="button"
              onClick={() => onTolak(dokumen)}
              disabled={terkunci}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-600/20 bg-red-50 px-3.5 py-2 text-[11.5px] font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <XCircle className="size-3.5" aria-hidden="true" />
              Tolak
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
