import { useCallback, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import Panel from "../../components/ui/Panel";
import SelectMenu from "../../components/ui/SelectMenu";
import useApiResource from "../../hooks/useApiResource";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import usePageTitle from "../../hooks/usePageTitle";
import { perPageOptions } from "../../lib/options";
import { listOpsiLowongan, listVerifikasi } from "./api";
import { statusVerifikasiOptions } from "./constants";
import { ErrorPanel } from "./Feedback";
import VerifikasiTable from "./VerifikasiTable";

const inputClass =
  "h-11 w-full rounded-full border border-ink/10 bg-white px-4 text-[13px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none";

const emptyResult = {
  items: [],
  meta: { total: 0, page: 1, lastPage: 1, perPage: 10 },
};

export default function VerifikasiPage() {
  usePageTitle("Verifikasi dokumen | RuangMagang");

  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [lowonganId, setLowonganId] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const kataKunci = useDebouncedValue(q.trim(), 350);

  const fetchOpsi = useCallback(() => listOpsiLowongan(), []);
  const opsiResource = useApiResource(fetchOpsi, {
    key: "perusahaan:verifikasi:lowongan",
  });

  const opsiLowongan = useMemo(() => opsiResource.data?.items ?? [], [opsiResource.data]);
  const lowonganOptions = useMemo(
    () => [
      { value: "", label: "Semua lowongan" },
      ...opsiLowongan.map((item) => ({
        value: String(item.id),
        label: item.posisi ?? item.judul,
      })),
    ],
    [opsiLowongan],
  );

  const fetchVerifikasi = useCallback(
    () => listVerifikasi({ q: kataKunci, status, lowonganId, perPage, page }),
    [kataKunci, status, lowonganId, perPage, page],
  );

  const { data, loading, error, reload } = useApiResource(fetchVerifikasi, {
    key: `perusahaan:verifikasi:${kataKunci}|${status}|${lowonganId}|${perPage}|${page}`,
  });

  const items = data?.items ?? [];
  const meta = data?.meta ?? emptyResult.meta;
  const total = meta.total;
  const activePage = meta.page;
  const lastPage = Math.max(meta.lastPage, 1);
  const firstRow = total ? (activePage - 1) * meta.perPage + 1 : 0;
  const lastRow = Math.min(activePage * meta.perPage, total);
  const hasFilter = Boolean(q.trim() || status || lowonganId);
  const pesanError =
    error?.response?.data?.message ?? "Daftar verifikasi gagal dimuat. Periksa koneksi lalu coba lagi.";

  const resetFilter = () => {
    setQ("");
    setStatus("");
    setLowonganId("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
            Dasbor perusahaan
          </p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Verifikasi dokumen
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {loading
              ? "Memuat lamaran masuk..."
              : `${total} lamaran${hasFilter ? " sesuai filter" : ""}.`}
          </p>
        </div>
      </div>

      {opsiResource.error && (
        <div className="flex flex-col gap-2 rounded-2xl border border-amber-700/15 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] leading-relaxed text-amber-900">
            Daftar lowongan untuk filter belum dapat dimuat.
          </p>
          <button
            type="button"
            onClick={opsiResource.reload}
            className="self-start rounded-full border border-amber-700/20 bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-amber-900 sm:self-auto"
          >
            Muat lowongan
          </button>
        </div>
      )}

      <Panel
        title="Lamaran masuk"
        description="Pilih lamaran untuk memeriksa dokumen dan memberikan keputusan verifikasi."
      >
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-moss/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={q}
              onChange={(event) => {
                setQ(event.target.value);
                setPage(1);
              }}
              placeholder="Cari nama pelamar atau posisi..."
              aria-label="Cari lamaran"
              maxLength={100}
              className={`${inputClass} pr-4 pl-10`}
            />
          </div>

          <SelectMenu
            value={lowonganId}
            onChange={(value) => {
              setLowonganId(value);
              setPage(1);
            }}
            options={lowonganOptions}
            ariaLabel="Filter lowongan"
            className="lg:w-[210px]"
          />

          <SelectMenu
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={statusVerifikasiOptions}
            ariaLabel="Filter status verifikasi"
            className="lg:w-[190px]"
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
          {error ? (
            <ErrorPanel
              title="Daftar verifikasi gagal dimuat"
              description={pesanError}
              onRetry={reload}
            />
          ) : (
            <VerifikasiTable items={items} loading={loading} hasFilter={hasFilter} />
          )}
        </div>

        {!loading && !error && total > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t border-ink/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] font-semibold text-moss">
              Menampilkan {firstRow}–{lastRow} dari {total} lamaran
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
