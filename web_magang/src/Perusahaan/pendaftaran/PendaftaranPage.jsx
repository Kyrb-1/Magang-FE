import { useCallback, useMemo, useState } from "react";
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Info,
  X,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState";
import Panel from "../../components/ui/Panel";
import SelectMenu from "../../components/ui/SelectMenu";
import StatusPill from "../../components/ui/StatusPill";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { formatTanggal } from "../../lib/format";
import { perPageOptions } from "../../lib/options";
import {
  statusLabels as lowonganStatusLabels,
  statusPendaftaranLabels,
  statusPendaftaranTones,
} from "../lowongan/constants";
import PendaftarTable from "./PendaftarTable";
import { listOpsiLowongan, listPendaftarLowongan } from "./api";
import { statusFilterOptions } from "./constants";

const emptyResult = {
  items: [],
  meta: { total: 0, page: 1, lastPage: 1, perPage: 10 },
};

function ErrorPanel({ title, description, onRetry }) {
  return (
    <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
      <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
      <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">{title}</p>
      <p className="mx-auto mt-1 max-w-[32rem] text-[12.5px] leading-relaxed text-amber-800">
        {description}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
      >
        Coba lagi
      </button>
    </div>
  );
}

export default function PendaftaranPage() {
  usePageTitle("Pendaftaran | RuangMagang");

  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const fetchOpsi = useCallback(() => listOpsiLowongan(), []);
  const opsiResource = useApiResource(fetchOpsi, {
    key: "perusahaan:pendaftaran:lowongan",
  });

  const opsi = useMemo(() => opsiResource.data?.items ?? [], [opsiResource.data]);
  const lowonganOptions = useMemo(
    () =>
      opsi.map((item) => ({
        value: String(item.id),
        label: `${item.posisi ?? item.judul}${item.bidang ? ` — ${item.bidang}` : ""}`,
      })),
    [opsi],
  );
  const urlLowongan = searchParams.get("lowongan") ?? "";
  const urlValid = opsi.some((item) => String(item.id) === urlLowongan);
  const activeLowonganId = urlValid ? urlLowongan : opsi[0] ? String(opsi[0].id) : "";

  const fetchPendaftar = useCallback(() => {
    if (!activeLowonganId) return Promise.resolve(emptyResult);

    return listPendaftarLowongan(activeLowonganId, { status, perPage, page });
  }, [activeLowonganId, status, perPage, page]);

  const { data, loading, error, reload } = useApiResource(fetchPendaftar, {
    key: `perusahaan:pendaftaran:${activeLowonganId}|${status}|${perPage}|${page}`,
  });

  const items = data?.items ?? [];
  const meta = data?.meta ?? emptyResult.meta;
  const total = meta.total;
  const activePage = meta.page;
  const lastPage = Math.max(meta.lastPage, 1);
  const firstRow = total ? (activePage - 1) * meta.perPage + 1 : 0;
  const lastRow = Math.min(activePage * meta.perPage, total);
  const hasFilter = Boolean(status);
  const selected = opsi.find((item) => String(item.id) === activeLowonganId);
  const belumTersedia = error?.response?.status === 501;
  const pesanError =
    error?.response?.data?.message ?? "Pendaftar gagal dimuat. Periksa koneksi lalu coba lagi.";
  const pesanOpsiError =
    opsiResource.error?.response?.data?.message ??
    "Daftar lowongan belum dapat diambil. Periksa koneksi ke server lalu coba lagi.";

  const muatUlang = () => {
    opsiResource.reload();
    reload();
  };

  const pilihLowongan = (value) => {
    setSearchParams({ lowongan: value }, { replace: true });
    setStatus("");
    setPage(1);
  };

  const resetFilter = () => {
    setStatus("");
    setPage(1);
  };

  const statusLowongan = selected?.status_pendaftaran ?? selected?.status;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
            Dasbor perusahaan
          </p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Pendaftaran
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {opsiResource.loading
              ? "Memuat lowongan..."
              : opsi.length === 0
                ? "Belum ada lowongan untuk menerima pendaftar."
                : hasFilter
                  ? `${total} pendaftar sesuai filter.`
                  : `${total} pendaftar pada lowongan terpilih.`}
          </p>
        </div>
      </div>

      {opsiResource.error ? (
        <ErrorPanel
          title="Lowongan gagal dimuat"
          description={pesanOpsiError}
          onRetry={muatUlang}
        />
      ) : opsiResource.loading ? (
        <div className="space-y-3">
          <div className="h-16 animate-pulse rounded-2xl bg-cream-deep/50" />
          <div className="h-64 animate-pulse rounded-[22px] bg-cream-deep/40" />
        </div>
      ) : opsi.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Belum ada lowongan"
          description="Tambahkan lowongan terlebih dahulu agar pendaftar dapat mulai melamar."
        />
      ) : (
        <>
          {selected && (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-ink/5 bg-white/70 px-4 py-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-leaf text-white">
                <Briefcase className="size-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-extrabold text-ink">
                  {selected.posisi ?? selected.judul}
                </p>
                <p className="truncate text-[11.5px] text-moss">
                  {[
                    selected.bidang,
                    selected.lokasi,
                    selected.tanggal_buka && selected.tanggal_tutup
                      ? `${formatTanggal(selected.tanggal_buka)} – ${formatTanggal(selected.tanggal_tutup)}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>
              {statusLowongan && (
                <StatusPill tone={statusPendaftaranTones[statusLowongan] ?? "neutral"}>
                  {statusPendaftaranLabels[statusLowongan] ??
                    lowonganStatusLabels[statusLowongan] ??
                    statusLowongan}
                </StatusPill>
              )}
            </div>
          )}

            <Panel
            title="Daftar pendaftar"
            description="Pilih lowongan untuk melihat pelamar yang masuk beserta statusnya."
          >
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
              <SelectMenu
                value={activeLowonganId}
                onChange={pilihLowongan}
                options={lowonganOptions}
                ariaLabel="Pilih lowongan"
                placeholder="Belum ada lowongan"
                className="lg:flex-1"
              />

              <SelectMenu
                value={status}
                onChange={(value) => {
                  setStatus(value);
                  setPage(1);
                }}
                options={statusFilterOptions}
                ariaLabel="Filter status pendaftar"
                className="lg:w-[160px]"
              />

              <SelectMenu
                value={perPage}
                onChange={(value) => {
                  setPerPage(Number(value));
                  setPage(1);
                }}
                options={perPageOptions}
                ariaLabel="Jumlah baris per halaman"
                className="lg:w-[130px]"
              />

              {hasFilter && (
                <button
                  type="button"
                  onClick={resetFilter}
                  className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-ink/10 bg-white px-4 text-[12px] font-bold text-moss transition hover:text-ink"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
            <div className="mt-4">
              {belumTersedia ? (
                <div className="flex items-start gap-3 rounded-2xl border border-dashed border-ink/10 bg-cream/50 px-4 py-5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-moss ring-1 ring-ink/5">
                    <Info className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-bold text-ink">
                      Fitur pendaftaran belum tersedia
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-moss">{pesanError}</p>
                  </div>
                </div>
              ) : error ? (
                <ErrorPanel
                  title="Pendaftar gagal dimuat"
                  description={pesanError}
                  onRetry={reload}
                />
              ) : (
                <PendaftarTable items={items} loading={loading} hasFilter={hasFilter} />
              )}
            </div>

            {!loading && !error && total > 0 && (
              <div className="mt-4 flex flex-col gap-3 border-t border-ink/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] font-semibold text-moss">
                  Menampilkan {firstRow}–{lastRow} dari {total} pendaftar
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage(activePage - 1)}
                    disabled={activePage <= 1}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3.5 py-2 text-[12px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ChevronLeft className="size-3.5" aria-hidden="true" />
                    Sebelumnya
                  </button>
                  <span className="px-1 text-[12px] font-bold text-ink">
                    {activePage} / {lastPage}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage(activePage + 1)}
                    disabled={activePage >= lastPage}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-3.5 py-2 text-[12px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Berikutnya
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
