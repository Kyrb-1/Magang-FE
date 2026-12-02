import { useCallback, useState } from "react";
import { ChevronLeft, ChevronRight, Info, Search, X } from "lucide-react";
import useApiResource from "../../hooks/useApiResource";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import usePageTitle from "../../hooks/usePageTitle";
import Panel from "../../components/ui/Panel";
import SelectMenu from "../../components/ui/SelectMenu";
import { perPageOptions } from "../../lib/options";
import LowonganTable from "./LowonganTable";
import { listLowongan } from "./api";
import { statusFilterOptions } from "./constants";

const inputClass =
  "h-11 w-full rounded-full border border-ink/10 bg-white px-4 text-[13px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none";

export default function LowonganPage() {
  usePageTitle("Data Lowongan | RuangMagang");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebouncedValue(search);

  const fetcher = useCallback(
    () => listLowongan({ search: debouncedSearch.trim(), status, perPage, page }),
    [debouncedSearch, status, perPage, page],
  );

  const { data, loading, error, reload } = useApiResource(fetcher, {
    key: `lowongan:${debouncedSearch.trim()}|${status}|${perPage}|${page}`,
  });

  const items = data?.items ?? [];
  const meta = data?.meta ?? {};
  const total = meta.total ?? 0;
  const activePage = meta.current_page ?? page;
  const lastPage = meta.last_page ?? 1;
  const rowsPerPage = meta.per_page ?? perPage;
  const firstRow = total ? (activePage - 1) * rowsPerPage + 1 : 0;
  const lastRow = Math.min(activePage * rowsPerPage, total);
  const hasFilter = Boolean(search || status);

  const resetFilter = () => {
    setSearch("");
    setStatus("");
    setPage(1);
  };

//

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">Data master</p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Lowongan
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {loading
              ? "Memuat data lowongan..."
              : hasFilter
                ? `${total} lowongan sesuai filter.`
                : `${total} lowongan terdaftar di sistem.`}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3">
        <Info className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden="true" />
        <p className="text-[12.5px] leading-relaxed text-moss">
          Lowongan ditambahkan dan diubah oleh akun perusahaan. Halaman ini hanya untuk memantau data
          yang sudah masuk.
        </p>
      </div>
      
      <Panel
        title="Daftar lowongan"
        description="Cari dan filter lowongan yang sudah dipublikasikan perusahaan."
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
              placeholder="Cari judul lowongan..."
              aria-label="Cari lowongan"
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
            ariaLabel="Filter status"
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
          <LowonganTable items={items} loading={loading} error={error} onRetry={reload} />
        </div>

        {!loading && !error && total > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t border-ink/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] font-semibold text-moss">
              Menampilkan {firstRow}–{lastRow} dari {total} lowongan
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
    </div>
  );
}
