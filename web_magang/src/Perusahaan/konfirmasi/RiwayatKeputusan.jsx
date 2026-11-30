import { CheckCircle2, CircleAlert, CircleX, History } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import Panel from "../../components/ui/Panel";
import StatusPill from "../../components/ui/StatusPill";
import { formatWaktu } from "../../lib/format";
import { ErrorPanel } from "../verifikasi/Feedback";
import { readKeputusan } from "./constants";

const dotStyles = {
  success: "bg-emerald-600 text-white",
  danger: "bg-red-600 text-white",
  neutral: "bg-ink text-white",
};

function RiwayatSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="h-[82px] animate-pulse rounded-2xl bg-cream-deep/50" />
      ))}
    </div>
  );
}

export default function RiwayatKeputusan({ data, loading, error, onRetry }) {
  const riwayat = data?.riwayat?.filter(Boolean) ?? [];

  return (
    <Panel
      title="Riwayat keputusan"
      description="Keputusan penerimaan atau penolakan yang pernah dicatat."
    >
      {loading ? (
        <RiwayatSkeleton />
      ) : error ? (
        <ErrorPanel
          title="Riwayat gagal dimuat"
          description={error?.response?.data?.message ?? "Periksa koneksi lalu coba lagi."}
          onRetry={onRetry}
        />
      ) : riwayat.length === 0 ? (
        <EmptyState
          icon={History}
          title="Belum ada keputusan"
          description="Riwayat akan muncul setelah lamaran diterima atau ditolak."
        />
      ) : (
        <div className="relative space-y-3">
          <div className="absolute top-2 bottom-2 left-[13px] w-px bg-ink/10" aria-hidden="true" />

          {riwayat.map((item, index) => {
            const status = readKeputusan(item.keputusan, item.label);

            return (
              <div key={`${item.waktu}-${index}`} className="flex gap-3">
                <span
                  className={`relative z-10 mt-1 grid size-6 shrink-0 place-items-center rounded-full ring-2 ring-cream ${dotStyles[status.tone] ?? dotStyles.neutral}`}
                >
                  {status.tone === "success" ? (
                    <CheckCircle2 className="size-3" aria-hidden="true" />
                  ) : status.tone === "danger" ? (
                    <CircleX className="size-3" aria-hidden="true" />
                  ) : (
                    <CircleAlert className="size-3" aria-hidden="true" />
                  )}
                </span>

                <article className="min-w-0 flex-1 rounded-2xl border border-ink/5 bg-white/70 px-3.5 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill tone={status.tone}>{status.label}</StatusPill>
                    <span className="text-[10.5px] font-semibold text-moss/70">
                      {formatWaktu(item.waktu)}
                    </span>
                  </div>

                  {item.catatan && (
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-moss">{item.catatan}</p>
                  )}

                  <p className="mt-1.5 text-[10.5px] font-semibold text-moss/70">
                    Oleh {item.oleh || "Sistem"}
                  </p>
                </article>
              </div>
            );
          })}
        </div>
      )}
    </Panel>
  );
}
