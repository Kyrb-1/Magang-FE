import { useCallback, useMemo, useState } from "react";
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock3,
  Search,
  X,
} from "lucide-react";
import useApiResource from "../../hooks/useApiResource";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import usePageTitle from "../../hooks/usePageTitle";
import Panel from "../../components/ui/Panel";
import SelectMenu from "../../components/ui/SelectMenu";
import ToastNotice from "../../components/ui/ToastNotice";
import { statTones } from "../../components/ui/statTones";
import { perPageOptions } from "../../lib/options";
import PerusahaanDetailDrawer from "./PerusahaanDetailDrawer";
import PerusahaanTable from "./PerusahaanTable";
import { getOpsiFilterPerusahaan, listPerusahaan } from "./api";
import {
  ringkasanPerusahaan,
  ringkasanPerusahaanKosong,
  statusPerusahaanOptions,
} from "./constants";

const inputClass =
  "h-11 w-full rounded-full border border-ink/10 bg-white px-4 text-[13px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none";

const ikonRingkasan = {
  pending: Clock3,
  aktif: CircleCheck,
  ditolak: CircleX,
  nonaktif: Ban,
};

const toneRingkasan = {
  pending: "warning",
  aktif: "success",
  ditolak: "danger",
  nonaktif: "muted",
};

export default function PerusahaanPage() {
  usePageTitle("Data Perusahaan | RuangMagang");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [bidang, setBidang] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState(null);
  const [notice, setNotice] = useState("");

  const debouncedSearch = useDebouncedValue(search);

  const fetcher = useCallback(
    () =>
      listPerusahaan({
        search: debouncedSearch.trim(),
        status,
        bidang,
        perPage,
        page,
      }),
    [debouncedSearch, status, bidang, perPage, page],
  );

  const { data, loading, error, reload } = useApiResource(fetcher, {
    key: `admin:perusahaan:${debouncedSearch.trim()}|${status}|${bidang}|${perPage}|${page}`,
  });
  const filterResource = useApiResource(getOpsiFilterPerusahaan, {
    key: "admin:perusahaan:opsi-filter",
  });

  const items = data?.items ?? [];
  const ringkasan = data?.ringkasan ?? ringkasanPerusahaanKosong;
  const meta = data?.meta ?? {};
  const total = meta.total ?? 0;
  const activePage = meta.page ?? page;
  const lastPage = meta.lastPage ?? 1;
  const rowsPerPage = meta.perPage ?? perPage;
  const firstRow = total ? (activePage - 1) * rowsPerPage + 1 : 0;
  const lastRow = Math.min(activePage * rowsPerPage, total);
  const hasFilter = Boolean(search || status || bidang);

  const bidangOptions = useMemo(() => {
    const daftar = Array.isArray(filterResource.data?.bidang) ? filterResource.data.bidang : [];

    return [
      { value: "", label: "Semua bidang" },
      ...daftar.map((item) => ({ value: item, label: item })),
    ];
  }, [filterResource.data]);

  const resetFilter = () => {
    setSearch("");
    setStatus("");
    setBidang("");
    setPage(1);
  };

  const pilihStatus = (nilai) => {
    setStatus((current) => (current === nilai ? "" : nilai));
    setPage(1);
  };

  const handleChanged = (message) => {
    setNotice(message);
    reload();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
          Data master
        </p>
        <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
          Perusahaan
        </h1>
        <p className="mt-1.5 text-[13px] text-moss">
          {loading
            ? "Memuat data perusahaan..."
            : hasFilter
              ? `${total} perusahaan sesuai filter.`
              : `${total} perusahaan terdaftar di sistem.`}
        </p>
      </div>

      <ToastNotice message={notice} onClose={() => setNotice("")} />

      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {ringkasanPerusahaan.map((item) => {
          const Icon = ikonRingkasan[item.key];
          const styles = statTones[toneRingkasan[item.key]] ?? statTones.neutral;
          const aktif = status === item.key;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => pilihStatus(item.key)}
              aria-pressed={aktif}
              className={`relative flex items-center gap-3 overflow-hidden rounded-2xl border ${styles.border} bg-white px-4 py-3.5 text-left transition hover:-translate-y-0.5 ${
                aktif ? "ring-2 ring-emerald-600/15" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 ${styles.accent}`}
              />

              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl ${styles.icon}`}
              >
                <Icon className="size-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-[19px] leading-none font-extrabold ${styles.value}`}
                >
                  {ringkasan[item.key] ?? 0}
                </span>
                <span className="mt-1 block text-[11.5px] font-semibold text-moss">
                  {item.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <Panel
        title="Daftar perusahaan"
        description="Pantau profil, status verifikasi, dan lowongan setiap perusahaan."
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
              placeholder="Cari nama, bidang, email, atau username..."
              aria-label="Cari perusahaan"
              className={`${inputClass} pr-4 pl-10`}
            />
          </div>

          <SelectMenu
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={statusPerusahaanOptions}
            ariaLabel="Filter status verifikasi"
            className="lg:w-[190px]"
          />

          {bidangOptions.length > 1 && (
            <SelectMenu
              value={bidang}
              onChange={(value) => {
                setBidang(value);
                setPage(1);
              }}
              options={bidangOptions}
              ariaLabel="Filter bidang"
              className="lg:w-[180px]"
            />
          )}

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
          <PerusahaanTable
            items={items}
            loading={loading}
            error={error}
            onDetail={setDetailId}
            onRetry={reload}
          />
        </div>

        {!loading && !error && total > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t border-ink/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] font-semibold text-moss">
              Menampilkan {firstRow}–{lastRow} dari {total} perusahaan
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

      {detailId !== null && (
        <PerusahaanDetailDrawer
          perusahaanId={detailId}
          onClose={() => setDetailId(null)}
          onChanged={handleChanged}
        />
      )}
    </div>
  );
}
