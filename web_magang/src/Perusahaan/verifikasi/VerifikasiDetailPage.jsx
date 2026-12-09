import { useCallback, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import Panel from "../../components/ui/Panel";
import StatusPill from "../../components/ui/StatusPill";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { parseValidationError } from "../../lib/validationError";
import { cariJudulLowongan } from "../lowongan/judul";
import useOpsiLowongan from "../lowongan/useOpsiLowongan";
import { readStatusPendaftar } from "../pendaftaran/constants";
import AlasanDialog from "./AlasanDialog";
import DokumenPreviewDialog from "./DokumenPreviewDialog";
import DokumenVerifikasiCard from "./DokumenVerifikasiCard";
import { ErrorPanel, InlineError, InlineInfo, SuccessNotice } from "./Feedback";
import ProfilPelamar from "./ProfilPelamar";
import RiwayatVerifikasi from "./RiwayatVerifikasi";
import {
  ambilBerkasDokumen,
  getRiwayatVerifikasi,
  getVerifikasi,
  mulaiVerifikasi,
  pesanGagalBerkas,
  terimaSemuaDokumen,
  tolakSemuaDokumen,
  ubahStatusDokumen,
} from "./api";
import { readStatusVerifikasi, statusDokumenSelesai } from "./constants";

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-44 animate-pulse rounded-[22px] bg-white/60" />
      <div className="h-72 animate-pulse rounded-[22px] bg-white/50" />
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="h-64 animate-pulse rounded-[22px] bg-white/50" />
        <div className="h-64 animate-pulse rounded-[22px] bg-white/50" />
      </div>
    </div>
  );
}

function buildAlasanUi(alasan) {
  if (!alasan) return null;

  if (alasan.dokumen && alasan.status === "perlu_perbaikan") {
    return {
      title: `Minta perbaikan ${alasan.dokumen.label}?`,
      description:
        "Pelamar akan menerima catatan perbaikan untuk dokumen ini. Pastikan catatan jelas dan mudah dipahami.",
      label: "Catatan perbaikan",
      confirmLabel: "Kirim permintaan",
      tone: "warning",
    };
  }

  if (alasan.dokumen) {
    return {
      title: `Tolak dokumen ${alasan.dokumen.label}?`,
      description:
        "Dokumen akan ditandai ditolak dan pelamar akan menerima alasan penolakan yang Anda tulis.",
      label: "Alasan penolakan",
      confirmLabel: "Tolak dokumen",
      tone: "danger",
    };
  }

  return {
    title: "Tolak semua dokumen?",
    description:
      "Seluruh dokumen lamaran akan ditandai ditolak dan pelamar akan menerima alasan penolakan ini.",
    label: "Alasan penolakan",
    confirmLabel: "Tolak semua",
    tone: "danger",
  };
}

export default function VerifikasiDetailPage() {
  usePageTitle("Verifikasi lamaran | RuangMagang");

  const { id } = useParams();
  const fetchDetail = useCallback(() => getVerifikasi(id), [id]);
  const detailResource = useApiResource(fetchDetail, {
    key: `perusahaan:verifikasi:detail:${id}`,
  });
  const fetchRiwayat = useCallback(() => getRiwayatVerifikasi(id), [id]);
  const riwayatResource = useApiResource(fetchRiwayat, {
    key: `perusahaan:verifikasi:riwayat:${id}`,
  });
  const opsiLowongan = useOpsiLowongan();

  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [pendingAction, setPendingAction] = useState("");
  const [downloading, setDownloading] = useState("");
  const [pratinjau, setPratinjau] = useState(null);
  const [alasan, setAlasan] = useState(null);
  const [konfirmasiTerima, setKonfirmasiTerima] = useState(false);
  const pendingRef = useRef(false);

  const detail = detailResource.data;
  const siswa = detail?.siswa;
  const judulLowongan = cariJudulLowongan(opsiLowongan.judulMap, detail?.lowongan);
  const dokumen = detail?.dokumen ?? [];
  const dokumenAda = dokumen.filter((item) => item.ada);
  const jumlahDokumen = dokumenAda.length;
  const jumlahSelesai = dokumenAda.filter((item) =>
    statusDokumenSelesai.includes(item.status),
  ).length;
  const jumlahMenunggu = dokumenAda.filter(
    (item) => !item.status || item.status === "menunggu_verifikasi",
  ).length;
  const semuaDiterima =
    dokumenAda.length > 0 && dokumenAda.every((item) => item.status === "diterima");
  const persenSelesai = jumlahDokumen ? Math.round((jumlahSelesai / jumlahDokumen) * 100) : 0;
  const status = readStatusVerifikasi(detail?.status_verifikasi, detail?.status_verifikasi_label);
  const statusLamaran = readStatusPendaftar(detail?.status_lamaran);
  const statusTerkunci = Boolean(detail?.status_lamaran) && detail.status_lamaran !== "menunggu";
  const pesanTerkunci =
    detail?.status_lamaran === "dibatalkan"
      ? "Lamaran ini sudah dibatalkan siswa, sehingga keputusan verifikasi tidak dapat diubah."
      : `Lamaran ini sudah ${statusLamaran.label.toLowerCase()}, sehingga keputusan verifikasi tidak dapat diubah.`;
  const namaPelamar = siswa?.data?.nama_lengkap ?? siswa?.data?.nama ?? "Pelamar";
  const sibuk = Boolean(pendingAction);

  const segarkan = () => {
    detailResource.reload();
    riwayatResource.reload();
  };

  const jalankan = async (kunci, aksi) => {
    if (pendingRef.current) return false;

    pendingRef.current = true;
    setPendingAction(kunci);
    setActionError("");

    try {
      const payload = await aksi();
      setNotice(payload?.message ?? "Perubahan verifikasi berhasil disimpan.");
      segarkan();
      return true;
    } catch (error) {
      const hasil = parseValidationError(error);
      setActionError(hasil.fields.catatan ?? hasil.message);
      return false;
    } finally {
      pendingRef.current = false;
      setPendingAction("");
    }
  };

  const handleMulai = () => jalankan("mulai", () => mulaiVerifikasi(id));

  const putuskanDokumen = async (dokumenItem, statusBaru, catatan = null) => {
    const payload = catatan ? { status: statusBaru, catatan } : { status: statusBaru };
    const berhasil = await jalankan(`${dokumenItem.jenis}:${statusBaru}`, () =>
      ubahStatusDokumen(id, dokumenItem.jenis, payload),
    );

    if (berhasil) setAlasan(null);

    return berhasil;
  };

  const handleTerimaSemua = async () => {
    const berhasil = await jalankan("terima-semua", () => terimaSemuaDokumen(id));

    if (berhasil) setKonfirmasiTerima(false);
  };

  const handleTolakSemua = async (catatan) => {
    const berhasil = await jalankan("tolak-semua", () => tolakSemuaDokumen(id, catatan));

    if (berhasil) setAlasan(null);

    return berhasil;
  };

  const bukaAlasan = (dokumenItem, statusBaru) => {
    setActionError("");
    setAlasan({ dokumen: dokumenItem, status: statusBaru });
  };

  const kirimAlasan = (catatan) => {
    if (!alasan) return;

    if (alasan.dokumen) {
      putuskanDokumen(alasan.dokumen, alasan.status, catatan);
      return;
    }

    handleTolakSemua(catatan);
  };

  const handleUnduh = async (dokumenItem) => {
    if (downloading) return;

    setDownloading(dokumenItem.jenis);
    setActionError("");

    try {
      const { blob, namaFile } = await ambilBerkasDokumen(id, dokumenItem);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = namaFile || `dokumen-${dokumenItem.jenis}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setActionError(
        await pesanGagalBerkas(
          error,
          `${dokumenItem.label} gagal diunduh. Periksa koneksi lalu coba lagi.`,
        ),
      );
    } finally {
      setDownloading("");
    }
  };

  const kunciAlasan = alasan
    ? alasan.dokumen
      ? `${alasan.dokumen.jenis}:${alasan.status}`
      : "tolak-semua"
    : "";
  const pendingAlasan = pendingAction === kunciAlasan;
  const alasanUi = buildAlasanUi(alasan);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/perusahaan/verifikasi"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-moss transition hover:text-ink"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Kembali ke daftar verifikasi
          </Link>
          <h1 className="mt-2 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Verifikasi lamaran
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {detail
              ? `${judulLowongan || "Lowongan"} • ${namaPelamar}`
              : "Memuat data lamaran..."}
          </p>
        </div>
      </div>
      <SuccessNotice message={notice} onClose={() => setNotice("")} />

      {!alasan && !konfirmasiTerima && (
        <InlineError message={actionError} onClose={() => setActionError("")} />
      )}

      {detailResource.loading ? (
        <DetailSkeleton />
      ) : detailResource.error ? (
        <ErrorPanel
          title="Data verifikasi gagal dimuat"
          description={
            detailResource.error?.response?.data?.message ??
            "Periksa koneksi ke server lalu coba lagi."
          }
          onRetry={detailResource.reload}
        />
      ) : !detail ? (
        <ErrorPanel
          title="Lamaran tidak ditemukan"
          description="Lamaran ini tidak tersedia atau bukan milik perusahaan Anda."
        />
      ) : (
        <>
          <Panel>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-white">
                  <FileCheck2 className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-extrabold tracking-tight text-ink">
                    {judulLowongan || "Lowongan magang"}
                  </h2>
                  <p className="mt-0.5 text-[12.5px] font-semibold text-moss">
                    {namaPelamar}
                    {siswa?.data?.nis ? ` • NIS ${siswa.data.nis}` : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusPill tone={status.tone}>{status.label}</StatusPill>
                    {detail.status_lamaran && (
                      <StatusPill tone={statusLamaran.tone}>
                        Lamaran: {statusLamaran.label}
                      </StatusPill>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap lg:justify-between items-center">
                    <div className="min-w-0">
                      <h3 className=""></h3>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex">
                <div className="min-w-[96px] rounded-2xl bg-cream/70 px-4 py-3 text-center">
                  <p className="text-[19px] leading-none font-extrabold text-ink">
                    {jumlahDokumen}
                  </p>
                  <p className="mt-1 text-[10px] font-bold tracking-wide text-moss/70 uppercase">
                    Dokumen
                  </p>
                </div>
                <div className="min-w-[96px] rounded-2xl bg-cream/70 px-4 py-3 text-center">
                  <p className="text-[19px] leading-none font-extrabold text-ink">
                    {jumlahSelesai}
                    <span className="text-[12px] text-moss">/{jumlahDokumen}</span>
                  </p>
                  <p className="mt-1 text-[10px] font-bold tracking-wide text-moss/70 uppercase">
                    Diperiksa
                  </p>
                </div>
              </div>
            </div>

            {jumlahDokumen > 0 && (
              <div className="mt-4">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-deep">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-emerald-600 to-leaf transition-[width] duration-300"
                    style={{ width: `${persenSelesai}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11.5px] font-semibold text-moss">
                  {jumlahSelesai} dari {jumlahDokumen} dokumen sudah diputuskan.
                </p>
              </div>
            )}
            {statusTerkunci ? (
              <div className="mt-4">
                {detail.status_lamaran === "ditolak" ? (
                  <InlineError message={pesanTerkunci} />
                ) : (
                  <InlineInfo message={pesanTerkunci} />
                )}
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/5 pt-4">
                {jumlahMenunggu > 0 && (
                  <button
                    type="button"
                    onClick={handleMulai}
                    disabled={sibuk}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/20 bg-emerald-50 px-4 py-2.5 text-[11.5px] font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {pendingAction === "mulai" ? (
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="size-3.5" aria-hidden="true" />
                    )}
                    Mulai verifikasi
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActionError("");
                    setKonfirmasiTerima(true);
                  }}
                  disabled={!jumlahDokumen || sibuk || semuaDiterima}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2.5 text-[11.5px] font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  Terima semua
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActionError("");
                    setAlasan({ dokumen: null, status: "ditolak" });
                  }}
                  disabled={!jumlahDokumen || sibuk}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-600/20 bg-red-50 px-4 py-2.5 text-[11.5px] font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <XCircle className="size-3.5" aria-hidden="true" />
                  Tolak semua
                </button>

                <p className="ml-auto text-[11.5px] font-semibold text-moss">
                  {jumlahSelesai < jumlahDokumen
                    ? `${jumlahDokumen - jumlahSelesai} dokumen belum diputuskan.`
                    : "Seluruh dokumen sudah diputuskan."}
                </p>
              </div>
            )}

            {!statusTerkunci && semuaDiterima && (
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-[12px] font-semibold text-emerald-900 ring-1 ring-emerald-700/15">
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                <span>
                  Semua dokumen sudah diterima. Terima atau tolak pelamar dilakukan di menu
                  Konfirmasi.
                </span>
                <Link
                  to={`/perusahaan/konfirmasi/${id}`}
                  className="font-bold underline underline-offset-2"
                >
                  Buka Konfirmasi
                </Link>
              </div>
            )}
          </Panel>

          <Panel
            title="Dokumen lamaran"
            description="Periksa setiap berkas, lalu berikan keputusan atau catatan perbaikan."
          >
            {dokumen.length === 0 ? (
              <EmptyState
                icon={FileCheck2}
                title="Belum ada dokumen"
                description="Lamaran ini belum memiliki dokumen yang dapat diverifikasi."
              />
            ) : (
              <div className="space-y-2.5">
                {dokumen.map((item) => (
                  <DokumenVerifikasiCard
                    key={item.jenis}
                    dokumen={item}
                    disabled={statusTerkunci}
                    pendingAction={pendingAction}
                    downloading={downloading === item.jenis}
                    onLihat={setPratinjau}
                    onUnduh={handleUnduh}
                    onTerima={(dokumenItem) => putuskanDokumen(dokumenItem, "diterima")}
                    onMintaPerbaikan={(dokumenItem) =>
                      bukaAlasan(dokumenItem, "perlu_perbaikan")
                    }
                    onTolak={(dokumenItem) => bukaAlasan(dokumenItem, "ditolak")}
                  />
                ))}
              </div>
            )}
          </Panel>

          <div className="grid items-start gap-5 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="space-y-5">
              <ProfilPelamar siswa={siswa} />

              <Panel title="Motivasi pelamar">
                {detail.motivasi ? (
                  <p className="whitespace-pre-line text-[12.5px] leading-relaxed text-ink/85">
                    {detail.motivasi}
                  </p>
                ) : (
                  <p className="text-[12.5px] text-moss">Pelamar tidak mencantumkan motivasi.</p>
                )}
              </Panel>
            </div>

            <RiwayatVerifikasi
              data={riwayatResource.data}
              loading={riwayatResource.loading}
              error={riwayatResource.error}
              onRetry={riwayatResource.reload}
            />
          </div>
        </>
      )}

      {pratinjau && (
        <DokumenPreviewDialog
          key={`${id}:${pratinjau.jenis}`}
          lamaranId={id}
          dokumen={pratinjau}
          onClose={() => setPratinjau(null)}
        />
      )}

      {alasan && (
        <AlasanDialog
          title={alasanUi.title}
          description={alasanUi.description}
          label={alasanUi.label}
          confirmLabel={alasanUi.confirmLabel}
          tone={alasanUi.tone}
          pending={pendingAlasan}
          error={actionError}
          onSubmit={kirimAlasan}
          onClose={() => setAlasan(null)}
        />
      )}

      <ConfirmDialog
        open={konfirmasiTerima}
        title="Terima semua dokumen?"
        description="Seluruh dokumen lamaran akan ditandai diterima dan pelamar akan menerima notifikasi hasil verifikasi."
        confirmLabel="Terima semua"
        pendingLabel="Menyimpan..."
        pending={pendingAction === "terima-semua"}
        error={actionError}
        tone="primary"
        icon={CheckCircle2}
        onConfirm={handleTerimaSemua}
        onClose={() => {
          if (!pendingAction) setKonfirmasiTerima(false);
        }}
      />
    </div>
  );
}