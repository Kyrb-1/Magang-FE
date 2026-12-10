import { useEffect, useState } from "react";
import {
  Ban,
  Building2,
  CircleAlert,
  CircleCheck,
  CircleX,
  RotateCcw,
  X,
} from "lucide-react";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import Panel from "../../components/ui/Panel";
import StatusPill from "../../components/ui/StatusPill";
import { formatTanggal, formatWaktu } from "../../lib/format";
import { parseValidationError } from "../../lib/validationError";
import AlasanDialog from "../../Perusahaan/verifikasi/AlasanDialog";
import {
  getPerusahaan,
  resolveLogoUrl,
  setujuiPerusahaan,
  tolakPerusahaan,
  ubahStatusPerusahaan,
} from "./api";
import { readStatusLowongan, readStatusPerusahaan } from "./constants";

const nadaStatus = {
  pending: "bg-amber-50 text-amber-900 ring-amber-700/15",
  aktif: "bg-emerald-50 text-emerald-900 ring-emerald-700/15",
  ditolak: "bg-red-50 text-red-900 ring-red-600/15",
  nonaktif: "bg-ink/5 text-moss ring-ink/10",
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
        <div key={index} className="h-32 animate-pulse rounded-2xl bg-white/60" />
      ))}
    </div>
  );
}

function Logo({ perusahaan }) {
  const [gagal, setGagal] = useState(false);
  const logo = resolveLogoUrl(perusahaan);
  const initial = (perusahaan?.nama ?? "P").charAt(0).toUpperCase();

  return (
    <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-emerald-600 to-leaf text-[17px] font-extrabold text-white">
      {logo && !gagal ? (
        <img
          src={logo}
          alt=""
          className="size-full object-cover"
          onError={() => setGagal(true)}
        />
      ) : initial || <Building2 className="size-5" aria-hidden="true" />}
    </span>
  );
}

function LowonganItem({ lowongan }) {
  const status = readStatusLowongan(lowongan);
  const periode = [formatTanggal(lowongan.tanggal_buka), formatTanggal(lowongan.tanggal_tutup)]
    .filter((item) => item !== "—")
    .join(" – ");

  return (
    <li className="rounded-xl border border-ink/5 bg-white/60 px-3.5 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12.5px] font-bold text-ink">{lowongan.posisi || "—"}</p>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-moss">
            {[lowongan.lokasi, `${lowongan.terisi ?? 0}/${lowongan.kuota ?? 0} terisi`]
              .filter(Boolean)
              .join(" • ")}
          </p>
          {periode && <p className="mt-0.5 text-[11px] text-moss/80">{periode}</p>}
        </div>
        <StatusPill tone={status.tone}>{status.label}</StatusPill>
      </div>
    </li>
  );
}

export default function PerusahaanDetailDrawer({ perusahaanId, onClose, onChanged }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState("");
  const [pendingAction, setPendingAction] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;

    getPerusahaan(perusahaanId)
      .then((payload) => {
        if (active) setDetail(payload);
      })
      .catch((caught) => {
        if (active) setError(parseValidationError(caught).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [perusahaanId]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== "Escape" || pendingAction) return;

      if (dialog) {
        setDialog("");
        return;
      }

      onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [dialog, onClose, pendingAction]);

  const bukaDialog = (jenis) => {
    setActionError("");
    setDialog(jenis);
  };

  const tutupDialog = () => {
    if (pendingAction) return;

    setDialog("");
    setActionError("");
  };

  const jalankanAksi = async (jenis, aksi, pesan) => {
    setPendingAction(jenis);
    setActionError("");

    try {
      await aksi();
      const terbaru = await getPerusahaan(perusahaanId);

      setDetail(terbaru);
      setDialog("");
      onChanged(pesan);
    } catch (caught) {
      setActionError(parseValidationError(caught).message);
    } finally {
      setPendingAction("");
    }
  };

  const status = readStatusPerusahaan(detail?.status);
  const lowongans = detail?.lowongans ?? [];
  const bisaSetujui = detail?.status === "pending" || detail?.status === "ditolak";
  const bisaTolak = detail?.status === "pending";
  const bisaNonaktif = detail?.status === "aktif";
  const bisaAktif = detail?.status === "nonaktif";

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Tutup detail perusahaan"
        onClick={onClose}
        className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
      />

      <div className="absolute inset-y-0 right-0 flex w-full max-w-[680px] flex-col bg-cream shadow-[0_0_60px_-10px_rgba(10,28,19,0.5)]">
        <div className="flex items-start justify-between gap-3 border-b border-ink/5 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.14em] text-moss/70 uppercase">
              Data perusahaan
            </p>
            <h2 className="mt-1 text-[17px] font-extrabold tracking-tight text-ink">
              Detail perusahaan
            </h2>
            <p className="mt-1 text-[11.5px] leading-relaxed text-moss">
              {loading ? "Memuat data..." : detail?.nama ?? "Perusahaan"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail perusahaan"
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
                Detail perusahaan gagal dimuat
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">{error}</p>
            </div>
          ) : !detail ? (
            <EmptyState
              title="Perusahaan tidak ditemukan"
              description="Data perusahaan ini tidak tersedia atau sudah dihapus."
            />
          ) : (
            <>
              <Panel>
                <div className="flex items-start gap-3.5">
                  <Logo perusahaan={detail} />
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-extrabold tracking-tight text-ink">
                      {detail.nama}
                    </h3>
                    <p className="mt-0.5 text-[12px] font-semibold text-moss">
                      {detail.bidang || "Bidang belum diisi"}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <StatusPill tone={status.tone}>{status.label}</StatusPill>
                      {detail.dibuat_pada && (
                        <span className="text-[10.5px] font-semibold text-moss/70">
                          Terdaftar {formatWaktu(detail.dibuat_pada)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-4 rounded-xl px-3.5 py-3 text-[12px] font-semibold ring-1 ${
                    nadaStatus[detail.status] ?? nadaStatus.nonaktif
                  }`}
                >
                  {detail.pesan_status}
                  {detail.diverifikasi_pada && (
                    <span className="mt-1 block text-[11px] font-medium opacity-80">
                      Diputuskan {formatWaktu(detail.diverifikasi_pada)}
                    </span>
                  )}
                </div>
              </Panel>

              <Panel title="Profil perusahaan">
                {detail.deskripsi && (
                  <p className="whitespace-pre-line text-[12.5px] leading-relaxed text-ink/85">
                    {detail.deskripsi}
                  </p>
                )}
                <dl
                  className={`grid gap-x-4 gap-y-3 sm:grid-cols-2 ${
                    detail.deskripsi ? "mt-4 border-t border-ink/5 pt-4" : ""
                  }`}
                >
                  <Info label="Alamat" value={detail.alamat} />
                  <Info label="No. telepon" value={detail.no_telepon} />
                  <Info label="Website" value={detail.website} />
                  <Info label="Email" value={detail.akun?.email} />
                  <Info label="Username" value={detail.akun?.username} />
                  <Info label="Jumlah lowongan" value={String(detail.jumlah_lowongan ?? 0)} />
                </dl>
              </Panel>

              <Panel
                title="Lowongan perusahaan"
                description={`${lowongans.length} lowongan tercatat.`}
              >
                {lowongans.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-ink/10 bg-cream/50 px-4 py-6 text-center text-[12.5px] leading-relaxed font-semibold text-moss">
                    Perusahaan ini belum memasang lowongan.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {lowongans.map((lowongan) => (
                      <LowonganItem key={lowongan.id} lowongan={lowongan} />
                    ))}
                  </ul>
                )}
              </Panel>
            </>
          )}
        </div>

        {detail && (
          <div className="flex flex-wrap items-center gap-2 border-t border-ink/5 px-5 py-4 sm:px-6">
            {bisaSetujui && (
              <button
                type="button"
                onClick={() => bukaDialog("setujui")}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-emerald-800"
              >
                <CircleCheck className="size-3.5" aria-hidden="true" />
                Setujui
              </button>
            )}
            {bisaTolak && (
              <button
                type="button"
                onClick={() => bukaDialog("tolak")}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-600/20 bg-white px-4 py-2.5 text-[12.5px] font-bold text-red-700 transition hover:bg-red-50"
              >
                <CircleX className="size-3.5" aria-hidden="true" />
                Tolak
              </button>
            )}
            {bisaNonaktif && (
              <button
                type="button"
                onClick={() => bukaDialog("nonaktif")}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-700/20 bg-white px-4 py-2.5 text-[12.5px] font-bold text-amber-800 transition hover:bg-amber-50"
              >
                <Ban className="size-3.5" aria-hidden="true" />
                Nonaktifkan
              </button>
            )}
            {bisaAktif && (
              <button
                type="button"
                onClick={() => bukaDialog("aktif")}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/20 bg-white px-4 py-2.5 text-[12.5px] font-bold text-emerald-800 transition hover:bg-emerald-50"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Aktifkan
              </button>
            )}
          </div>
        )}
      </div>

      {detail && (
        <>
          <ConfirmDialog
            open={dialog === "setujui"}
            title={`Setujui ${detail.nama}?`}
            description="Perusahaan akan berstatus aktif dan dapat memasang lowongan untuk siswa."
            confirmLabel="Setujui perusahaan"
            pendingLabel="Menyetujui..."
            pending={pendingAction === "setujui"}
            error={actionError}
            tone="primary"
            onConfirm={() =>
              jalankanAksi(
                "setujui",
                () => setujuiPerusahaan(perusahaanId),
                `${detail.nama} berhasil disetujui.`,
              )
            }
            onClose={tutupDialog}
          />

          <ConfirmDialog
            open={dialog === "nonaktif"}
            title={`Nonaktifkan ${detail.nama}?`}
            description="Akun perusahaan tidak dapat dipakai lagi dan semua lowongan yang masih dibuka akan ikut ditutup."
            confirmLabel="Nonaktifkan perusahaan"
            pendingLabel="Menonaktifkan..."
            pending={pendingAction === "nonaktif"}
            error={actionError}
            tone="danger"
            icon={Ban}
            onConfirm={() =>
              jalankanAksi(
                "nonaktif",
                () => ubahStatusPerusahaan(perusahaanId, "nonaktif"),
                `${detail.nama} berhasil dinonaktifkan.`,
              )
            }
            onClose={tutupDialog}
          />

          <ConfirmDialog
            open={dialog === "aktif"}
            title={`Aktifkan ${detail.nama}?`}
            description="Perusahaan dapat kembali masuk dan mengelola lowongannya."
            confirmLabel="Aktifkan perusahaan"
            pendingLabel="Mengaktifkan..."
            pending={pendingAction === "aktif"}
            error={actionError}
            tone="primary"
            icon={RotateCcw}
            onConfirm={() =>
              jalankanAksi(
                "aktif",
                () => ubahStatusPerusahaan(perusahaanId, "aktif"),
                `${detail.nama} berhasil diaktifkan.`,
              )
            }
            onClose={tutupDialog}
          />

          {dialog === "tolak" && (
            <AlasanDialog
              title={`Tolak pendaftaran ${detail.nama}?`}
              description="Perusahaan akan menerima alasan penolakan yang Anda tulis."
              label="Alasan penolakan"
              confirmLabel="Tolak perusahaan"
              pendingLabel="Menolak..."
              pending={pendingAction === "tolak"}
              error={actionError}
              tone="danger"
              emptyMessage="Alasan penolakan wajib diisi."
              placeholder="Jelaskan alasan penolakan agar perusahaan dapat memperbaiki datanya."
              onSubmit={(alasan) =>
                jalankanAksi(
                  "tolak",
                  () => tolakPerusahaan(perusahaanId, alasan),
                  `Pendaftaran ${detail.nama} ditolak.`,
                )
              }
              onClose={tutupDialog}
            />
          )}
        </>
      )}
    </div>
  );
}
