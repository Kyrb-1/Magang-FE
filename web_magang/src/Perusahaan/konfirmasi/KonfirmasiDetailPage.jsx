import { useCallback, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  FileCheck2,
  XCircle,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import Panel from "../../components/ui/Panel";
import StatusPill from "../../components/ui/StatusPill";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { formatTanggal, formatWaktu } from "../../lib/format";
import { parseValidationError } from "../../lib/validationError";
import { cariJudulLowongan } from "../lowongan/judul";
import useOpsiLowongan from "../lowongan/useOpsiLowongan";
import { readStatusPendaftar } from "../pendaftaran/constants";
import AlasanDialog from "../verifikasi/AlasanDialog";
import DokumenPreviewDialog from "../verifikasi/DokumenPreviewDialog";
import { ErrorPanel, InlineError, SuccessNotice } from "../verifikasi/Feedback";
import ProfilPelamar from "../verifikasi/ProfilPelamar";
import { ambilBerkasDokumen, pesanGagalBerkas } from "../verifikasi/api";
import DokumenKonfirmasiCard from "./DokumenKonfirmasiCard";
import RiwayatKeputusan from "./RiwayatKeputusan";
import TerimaDrawer from "./TerimaDrawer";
import { getKonfirmasi, getRiwayatKonfirmasi, tolakLamaran } from "./api";
import { daftarKurang, readKeputusan, readKesiapan } from "./constants";

function InfoItem({ label, value }) {
  return (
    <div>
      <dt className="text-[10.5px] font-bold tracking-wide text-moss/70 uppercase">{label}</dt>
      <dd className="mt-0.5 text-[12.5px] font-semibold text-ink">{value || "—"}</dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-52 animate-pulse rounded-[22px] bg-white/60" />
      <div className="h-72 animate-pulse rounded-[22px] bg-white/50" />
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="h-64 animate-pulse rounded-[22px] bg-white/50" />
        <div className="h-64 animate-pulse rounded-[22px] bg-white/50" />
      </div>
    </div>
  );
}

export default function KonfirmasiDetailPage() {
  usePageTitle("Konfirmasi lamaran | RuangMagang");

  const { id } = useParams();
  const fetchDetail = useCallback(() => getKonfirmasi(id), [id]);
  const detailResource = useApiResource(fetchDetail, {
    key: `perusahaan:konfirmasi:detail:${id}`,
  });
  const fetchRiwayat = useCallback(() => getRiwayatKonfirmasi(id), [id]);
  const riwayatResource = useApiResource(fetchRiwayat, {
    key: `perusahaan:konfirmasi:riwayat:${id}`,
  });
  const opsiLowongan = useOpsiLowongan();

  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [pendingTolak, setPendingTolak] = useState(false);
  const [downloading, setDownloading] = useState("");
  const [pratinjau, setPratinjau] = useState(null);
  const [terimaOpen, setTerimaOpen] = useState(false);
  const [tolakOpen, setTolakOpen] = useState(false);
  const pendingRef = useRef(false);

  const detail = detailResource.data;
  const siswa = detail?.siswa;
  const judulLowongan = cariJudulLowongan(opsiLowongan.judulMap, detail?.lowongan);
  const dokumen = detail?.dokumen ?? [];
  const dokumenWajib = dokumen.filter((item) => item.wajib);
  const wajibDiterima = dokumenWajib.filter((item) => item.status === "diterima").length;
  const persenWajib = dokumenWajib.length
    ? Math.round((wajibDiterima / dokumenWajib.length) * 100)
    : 0;
  const kurang = daftarKurang(detail?.kurang);
  const statusLamaran = readStatusPendaftar(detail?.status_lamaran);
  const kesiapan = readKesiapan(detail?.siap_diputuskan);
  const keputusan = readKeputusan(detail?.keputusan?.keputusan, detail?.keputusan?.label);
  const namaPelamar = siswa?.data?.nama_lengkap ?? siswa?.data?.nama ?? "Pelamar";
  const penerimaan = detail?.data_penerimaan;

  const segarkan = () => {
    detailResource.reload();
    riwayatResource.reload();
  };

  const handleTerimaSaved = (payload) => {
    setNotice(payload?.message ?? "Siswa berhasil diterima.");
    setActionError("");
    setTerimaOpen(false);
    segarkan();
  };

  const handleTolak = async (alasan) => {
    if (pendingRef.current) return;

    pendingRef.current = true;
    setPendingTolak(true);
    setActionError("");

    try {
      const payload = await tolakLamaran(id, alasan);
      setNotice(payload?.message ?? "Lamaran siswa berhasil ditolak.");
      setTolakOpen(false);
      segarkan();
    } catch (error) {
      const hasil = parseValidationError(error);
      setActionError(hasil.fields.alasan ?? hasil.message);
    } finally {
      pendingRef.current = false;
      setPendingTolak(false);
    }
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/perusahaan/konfirmasi"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-moss transition hover:text-ink"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Kembali ke daftar konfirmasi
          </Link>
          <h1 className="mt-2 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Konfirmasi lamaran
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {detail
              ? `${judulLowongan || "Lowongan"} • ${namaPelamar}`
              : "Memuat data lamaran..."}
          </p>
        </div>
      </div>

      <SuccessNotice message={notice} onClose={() => setNotice("")} />

      {!tolakOpen && <InlineError message={actionError} onClose={() => setActionError("")} />}

      {detailResource.loading ? (
        <DetailSkeleton />
      ) : detailResource.error ? (
        <ErrorPanel
          title="Data konfirmasi gagal dimuat"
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
                  <p className="mt-0.5 text-[11px] text-moss/70">
                    Didaftarkan {formatWaktu(detail.tanggal_daftar)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusPill tone={statusLamaran.tone}>
                      Lamaran: {statusLamaran.label}
                    </StatusPill>
                    {detail.status_lamaran === "menunggu" && (
                      <StatusPill tone={kesiapan.tone}>{kesiapan.label}</StatusPill>
                    )}
                  </div>
                </div>
              </div>

              <div className="min-w-[150px] rounded-2xl bg-cream/70 px-4 py-3 text-center">
                <p className="text-[19px] leading-none font-extrabold text-ink">
                  {wajibDiterima}
                  <span className="text-[12px] text-moss">/{dokumenWajib.length}</span>
                </p>
                <p className="mt-1 text-[10px] font-bold tracking-wide text-moss/70 uppercase">
                  Dokumen wajib diterima
                </p>
              </div>
            </div>

            {dokumenWajib.length > 0 && (
              <div className="mt-4">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-deep">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-emerald-600 to-leaf transition-[width] duration-300"
                    style={{ width: `${persenWajib}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11.5px] font-semibold text-moss">
                  {wajibDiterima} dari {dokumenWajib.length} dokumen wajib sudah diterima.
                </p>
              </div>
            )}

            {detail.status_lamaran === "dibatalkan" ? (
              <div className="mt-4">
                <InlineError message="Lamaran ini sudah dibatalkan siswa, sehingga tidak dapat diputuskan." />
              </div>
            ) : detail.bisa_diputuskan ? (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/5 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setActionError("");
                    setTerimaOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2.5 text-[11.5px] font-bold text-white transition hover:bg-emerald-800"
                >
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  Terima siswa
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActionError("");
                    setTolakOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-600/20 bg-red-50 px-4 py-2.5 text-[11.5px] font-bold text-red-700 transition hover:bg-red-100"
                >
                  <XCircle className="size-3.5" aria-hidden="true" />
                  Tolak lamaran
                </button>

                <p className="ml-auto text-[11.5px] font-semibold text-moss">
                  Seluruh dokumen wajib sudah diterima.
                </p>
              </div>
            ) : detail.status_lamaran === "menunggu" ? (
              <div className="mt-4 rounded-2xl border border-amber-700/15 bg-amber-50 px-4 py-3.5">
                <div className="flex items-start gap-2.5">
                  <CircleAlert className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <div>
                    <p className="text-[12.5px] font-bold text-amber-900">
                      Lamaran belum siap diputuskan
                    </p>
                    {kurang.length > 0 ? (
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11.5px] leading-relaxed text-amber-800">
                        {kurang.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-[11.5px] leading-relaxed text-amber-800">
                        Dokumen wajib belum seluruhnya diterima.
                      </p>
                    )}
                    <Link
                      to={`/perusahaan/verifikasi/${detail.id}`}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-amber-700/20 bg-white px-3.5 py-1.5 text-[11px] font-bold text-amber-900"
                    >
                      Buka verifikasi dokumen
                    </Link>
                  </div>
                </div>
              </div>
            ) : null}

            {detail.keputusan && (
              <div
                className={`mt-4 rounded-2xl px-4 py-3.5 ring-1 ${
                  keputusan.tone === "success"
                    ? "bg-emerald-50 text-emerald-900 ring-emerald-700/15"
                    : "bg-red-50 text-red-900 ring-red-600/15"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone={keputusan.tone}>{keputusan.label}</StatusPill>
                  <span className="text-[11px] font-semibold opacity-70">
                    {formatWaktu(detail.keputusan.waktu)}
                  </span>
                </div>
                {detail.keputusan.catatan && (
                  <p className="mt-1.5 text-[12px] leading-relaxed font-semibold">
                    {detail.keputusan.catatan}
                  </p>
                )}
                <p className="mt-1.5 text-[10.5px] font-semibold opacity-70">
                  Oleh {detail.keputusan.oleh || "Sistem"}
                </p>
              </div>
            )}
          </Panel>

          {penerimaan && (
            <Panel
              title="Data penerimaan"
              description="Data ini tersimpan bersama keputusan penerimaan dan penempatan magang."
            >
              <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                <InfoItem label="Tanggal mulai" value={formatTanggal(penerimaan.tanggal_mulai)} />
                <InfoItem label="Tanggal selesai" value={formatTanggal(penerimaan.tanggal_selesai)} />
                <InfoItem label="Nama penandatangan" value={penerimaan.nama_penandatangan} />
                <InfoItem
                  label="Jabatan penandatangan"
                  value={penerimaan.jabatan_penandatangan}
                />
                <InfoItem label="Lokasi surat" value={penerimaan.lokasi_surat} />
                <InfoItem label="Nama pembimbing" value={penerimaan.nama_pembimbing} />
                <InfoItem label="Kontak pembimbing" value={penerimaan.kontak_pembimbing} />
              </dl>

              {penerimaan.catatan_surat && (
                <div className="mt-4 rounded-xl bg-cream/70 px-3.5 py-3">
                  <p className="text-[10.5px] font-bold tracking-wide text-moss/70 uppercase">
                    Catatan pada surat
                  </p>
                  <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-ink/85">
                    {penerimaan.catatan_surat}
                  </p>
                </div>
              )}
            </Panel>
          )}

          <Panel
            title="Dokumen lamaran"
            description="Status dokumen wajib menjadi acuan kelayakan keputusan penerimaan."
          >
            {dokumen.length === 0 ? (
              <EmptyState
                icon={FileCheck2}
                title="Belum ada dokumen"
                description="Lamaran ini belum memiliki dokumen yang dapat diperiksa."
              />
            ) : (
              <div className="space-y-2.5">
                {dokumen.map((item) => (
                  <DokumenKonfirmasiCard
                    key={item.jenis}
                    dokumen={item}
                    downloading={downloading === item.jenis}
                    onLihat={setPratinjau}
                    onUnduh={handleUnduh}
                  />
                ))}
              </div>
            )}
          </Panel>

          <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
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

            <RiwayatKeputusan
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

      {tolakOpen && (
        <AlasanDialog
          title={`Tolak lamaran ${namaPelamar}?`}
          description="Lamaran akan ditandai ditolak dan pelamar akan menerima alasan penolakan yang Anda tulis."
          label="Alasan penolakan"
          confirmLabel="Tolak lamaran"
          pendingLabel="Memproses..."
          tone="danger"
          pending={pendingTolak}
          error={actionError}
          emptyMessage="Alasan penolakan wajib diisi."
          onSubmit={handleTolak}
          onClose={() => setTolakOpen(false)}
        />
      )}

      {terimaOpen && (
        <TerimaDrawer
          lamaranId={id}
          onClose={() => setTerimaOpen(false)}
          onSaved={handleTerimaSaved}
        />
      )}
    </div>
  );
}
