import { useEffect, useState } from "react";
import { CircleAlert, UserRound, X } from "lucide-react";
import DataPenerimaanPanel from "../../components/ui/DataPenerimaanPanel";
import EmptyState from "../../components/ui/EmptyState";
import Panel from "../../components/ui/Panel";
import StatusPill from "../../components/ui/StatusPill";
import { formatTanggal, formatWaktu } from "../../lib/format";
import { getPendaftaran } from "./api";
import { readStatusPendaftaran } from "./constants";

const DOKUMEN_TONES = {
  diterima: "success",
  ditolak: "danger",
  menunggu_verifikasi: "warning",
  pending: "warning",
};

const PENEMPATAN_TONES = {
  berlangsung: "success",
  selesai: "neutral",
  dibatalkan: "danger",
};

const RIWAYAT_DOTS = {
  success: "bg-emerald-600",
  warning: "bg-amber-500",
  danger: "bg-red-600",
  neutral: "bg-ink/40",
  info: "bg-sky-500",
};

function Info({ label, value }) {
  return (
    <div>
      <dt className="text-[10.5px] font-bold tracking-wide text-moss/70 uppercase">{label}</dt>
      <dd className="mt-0.5 text-[12.5px] font-semibold break-words text-ink">{value || "—"}</dd>
    </div>
  );
}

function DrawerSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="h-36 animate-pulse rounded-2xl bg-white/60" />
      ))}
    </div>
  );
}

export default function PendaftaranDetailDrawer({ pendaftaranId, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getPendaftaran(pendaftaranId)
      .then((payload) => {
        if (active) setDetail(payload);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message ?? "Detail pendaftaran gagal dimuat. Coba lagi.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pendaftaranId]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const siswa = detail?.siswa;
  const lowongan = detail?.lowongan;
  const penempatan = detail?.penempatan;
  const dokumen = detail?.dokumen ?? [];
  const riwayat = detail?.riwayat ?? [];
  const status = readStatusPendaftaran(detail?.status);
  const identitas = [siswa?.nis ? `NIS ${siswa.nis}` : null, siswa?.kelas, siswa?.jurusan]
    .filter(Boolean)
    .join(" • ");

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Tutup detail pendaftaran"
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
      />

      <div className="absolute inset-y-0 right-0 flex w-full max-w-[720px] flex-col bg-cream shadow-[0_0_60px_-10px_rgba(10,28,19,0.5)]">
        <div className="flex items-start justify-between gap-3 border-b border-ink/5 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.14em] text-moss/70 uppercase">
              Data pendaftaran
            </p>
            <h2 className="mt-1 text-[17px] font-extrabold tracking-tight text-ink">
              Detail lamaran
            </h2>
            <p className="mt-1 text-[11.5px] leading-relaxed text-moss">
              {loading ? "Memuat data..." : siswa?.nama_lengkap ?? "Pelamar"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pendaftaran"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/10 bg-white/70 text-moss transition hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          {loading ? (
            <DrawerSkeleton />
          ) : error ? (
            <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
              <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
              <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">
                Detail pendaftaran gagal dimuat
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">{error}</p>
            </div>
          ) : !detail ? (
            <EmptyState
              title="Pendaftaran tidak ditemukan"
              description="Data pendaftaran ini tidak tersedia atau sudah dihapus."
            />
          ) : (
            <>
              <Panel>
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-white">
                    <UserRound className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-extrabold tracking-tight text-ink">
                      {siswa?.nama_lengkap ?? "Pelamar"}
                    </h3>
                    <p className="mt-0.5 text-[12px] font-semibold text-moss">
                      {identitas || "Identitas belum lengkap"}
                    </p>
                    <div className="mt-2">
                      <StatusPill tone={status.tone}>{status.label}</StatusPill>
                    </div>
                  </div>
                </div>

                <dl className="mt-4 grid gap-x-4 gap-y-3 border-t border-ink/5 pt-4 sm:grid-cols-2">
                  <Info label="Tanggal daftar" value={formatWaktu(detail.tanggal_daftar)} />
                  <Info label="Lowongan" value={lowongan?.judul} />
                  <Info
                    label="Perusahaan"
                    value={lowongan?.perusahaan?.nama ?? lowongan?.nama_perusahaan}
                  />
                  <Info label="Lokasi" value={lowongan?.lokasi} />
                </dl>
              </Panel>

              <DataPenerimaanPanel
                data={detail.data_penerimaan}
                showInternal
                description="Rincian penerimaan yang disimpan perusahaan untuk penempatan magang."
                emptyMessage={
                  detail.status === "diterima"
                    ? "Lamaran sudah diterima, tetapi data penerimaan belum diisi perusahaan."
                    : "Data penerimaan muncul setelah lamaran diterima perusahaan."
                }
              />

              <Panel
                title="Penempatan magang"
                description="Data penempatan yang dibuat saat siswa diterima."
              >
                {penempatan ? (
                  <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                    <Info label="Posisi" value={penempatan.posisi} />
                    <Info label="Perusahaan" value={penempatan.nama_perusahaan} />
                    <Info label="Lokasi" value={penempatan.lokasi} />
                    <Info label="Tanggal mulai" value={formatTanggal(penempatan.tanggal_mulai)} />
                    <Info
                      label="Tanggal selesai"
                      value={formatTanggal(penempatan.tanggal_selesai)}
                    />
                    <div>
                      <dt className="text-[10.5px] font-bold tracking-wide text-moss/70 uppercase">
                        Status
                      </dt>
                      <dd className="mt-1">
                        <StatusPill
                          tone={PENEMPATAN_TONES[penempatan.status] ?? "neutral"}
                        >
                          {penempatan.status ?? "—"}
                        </StatusPill>
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="rounded-xl border border-dashed border-ink/10 bg-cream/50 px-4 py-6 text-center text-[12.5px] leading-relaxed font-semibold text-moss">
                    Belum ada data penempatan untuk lamaran ini.
                  </p>
                )}
              </Panel>

              {dokumen.length > 0 && (
                <Panel
                  title="Dokumen lamaran"
                  description="Status verifikasi dokumen pendukung lamaran."
                >
                  <ul className="space-y-2">
                    {dokumen.map((item) => (
                      <li
                        key={item.jenis}
                        className="flex items-start justify-between gap-3 rounded-xl border border-ink/5 bg-white/60 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold text-ink">{item.label}</p>
                          {item.catatan && (
                            <p className="mt-0.5 text-[11.5px] leading-relaxed text-moss">
                              {item.catatan}
                            </p>
                          )}
                        </div>
                        <StatusPill
                          tone={item.ada ? DOKUMEN_TONES[item.status] ?? "neutral" : "neutral"}
                        >
                          {item.ada ? item.status_label ?? item.status ?? "—" : "Tidak ada"}
                        </StatusPill>
                      </li>
                    ))}
                  </ul>
                </Panel>
              )}

              <Panel
                title="Riwayat status"
                description="Perubahan status lamaran beserta catatannya."
              >
                {riwayat.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-ink/10 bg-cream/50 px-4 py-6 text-center text-[12.5px] leading-relaxed font-semibold text-moss">
                    Belum ada riwayat status.
                  </p>
                ) : (
                  <ol className="space-y-3">
                    {riwayat.map((item, index) => {
                      const itemStatus = readStatusPendaftaran(item.status_baru);

                      return (
                        <li key={`${item.waktu}-${index}`} className="flex gap-3">
                          <span
                            className={`mt-1.5 size-2.5 shrink-0 rounded-full ${
                              RIWAYAT_DOTS[itemStatus.tone] ?? RIWAYAT_DOTS.neutral
                            }`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <StatusPill tone={itemStatus.tone}>{itemStatus.label}</StatusPill>
                              <span className="text-[10.5px] font-semibold text-moss/70">
                                {formatWaktu(item.waktu)}
                              </span>
                            </div>
                            {item.catatan && (
                              <p className="mt-1 text-[12px] leading-relaxed text-moss">
                                {item.catatan}
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </Panel>

              {detail.motivasi && (
                <Panel title="Motivasi pelamar">
                  <p className="whitespace-pre-line text-[12.5px] leading-relaxed text-ink/85">
                    {detail.motivasi}
                  </p>
                </Panel>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-end border-t border-ink/5 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-ink/10 bg-white/70 px-4 py-2.5 text-[12.5px] font-bold text-moss transition hover:text-ink"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
