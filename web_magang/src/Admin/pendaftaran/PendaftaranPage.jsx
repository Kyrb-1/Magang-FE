import { useCallback, useState } from "react";
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  ClipboardList,
  Search,
  X,
} from "lucide-react";
import Panel from "../../components/ui/Panel";
import SelectMenu from "../../components/ui/SelectMenu";
import StatCard from "../../components/ui/StatCard";
import useApiResource from "../../hooks/useApiResource";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import usePageTitle from "../../hooks/usePageTitle";
import { perPageOptions } from "../../lib/options";
import PendaftaranDetailDrawer from "./PendaftaranDetailDrawer";
import PendaftaranTable from "./PendaftaranTable";
import { listPendaftaran } from "./api";
import { statusFilterOptions } from "./constants";

const inputClass =
  "h-11 w-full rounded-full border border-ink/10 bg-white px-4 text-[13px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none";

const emptyRingkasan = {
  total: 0,
  menunggu: 0,
  diterima: 0,
  ditolak: 0,
  dibatalkan: 0,
};

export default function PendaftaranPage() {
  usePageTitle("Pendaftaran | RuangMagang");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState(null);

  const debouncedSearch = useDebouncedValue(search);

  const fetcher = useCallback(
    () => listPendaftaran({ search: debouncedSearch.trim(), status, perPage, page }),
    [debouncedSearch, status, perPage, page],
  );

  const filterKey = [debouncedSearch.trim(), status, perPage, page].join("|");
  const { data, loading, error, reload } = useApiResource(fetcher, {
    key: `admin:pendaftaran:${filterKey}`,
  });

  const items = data?.items ?? [];
  const ringkasan = data?.ringkasan ?? emptyRingkasan;
  const meta = data?.meta ?? { total: 0, page: 1, lastPage: 1, perPage };
  const total = meta.total;
  const activePage = meta.page;
  const lastPage = Math.max(meta.lastPage, 1);
  const firstRow = total ? (activePage - 1) * meta.perPage + 1 : 0;
  const lastRow = Math.min(activePage * meta.perPage, total);
  const hasFilter = Boolean(search || status);

  const resetFilter = () => {
    setSearch("");
    setStatus("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
            Data master
          </p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Pendaftaran
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {loading
              ? "Memuat data pendaftaran..."
              : hasFilter
                ? `${total} pendaftaran sesuai filter.`
                : `${ringkasan.total} pendaftaran tercatat di sistem.`}
          </p>
        </div>
      </div>  

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          icon={ClipboardList}
          label="Total"
          value={ringkasan.total}
          hint="Seluruh pendaftaran"
          tone="info"
          loading={loading}
        />
        <StatCard
          icon={Clock}
          label="Menunggu"
          value={ringkasan.menunggu}
          hint="Belum diverifikasi"
          tone="warning"
          loading={loading}
        />
        <StatCard
          icon={CircleCheck}
          label="Diterima"
          value={ringkasan.diterima}
          hint="Lolos seleksi"
          tone="success"
          loading={loading}
        />
        <StatCard
          icon={CircleX}
          label="Ditolak"
          value={ringkasan.ditolak}
          hint="Tidak lolos seleksi"
          tone="danger"
          loading={loading}
        />
        <StatCard
          icon={Ban}
          label="Dibatalkan"
          value={ringkasan.dibatalkan}
          hint="Ditarik pelamar"
          tone="muted"
          loading={loading}
        />
      </div>

      <Panel
        title="Daftar pendaftaran"
        description="Pantau seluruh lamaran siswa beserta lowongan dan perusahaannya."
      >
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-moss/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Cari nama siswa, NIS, atau lowongan..."
              aria-label="Cari pendaftaran"
              className={`${inputClass} pr-4 pl-10`}
            />
          </div>

          <SelectMenu
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={statusFilterOptions}
            ariaLabel="Filter status pendaftaran"
            className="lg:w-[180px]"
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
          <PendaftaranTable
            items={items}
            loading={loading}
            error={error}
            hasFilter={hasFilter}
            onRetry={reload}
            onDetail={(pendaftaran) => setDetailId(pendaftaran.id)}
          />
        </div>

        {!loading && !error && total > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t border-ink/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] font-semibold text-moss">
              Menampilkan {firstRow}–{lastRow} dari {total} pendaftaran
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

      {detailId && (
        <PendaftaranDetailDrawer
          key={detailId}
          pendaftaranId={detailId}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  );
}
