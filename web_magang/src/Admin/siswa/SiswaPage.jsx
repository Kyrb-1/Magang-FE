import { useCallback, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import useApiResource from "../../hooks/useApiResource";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import usePageTitle from "../../hooks/usePageTitle";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Panel from "../../components/ui/Panel";
import SelectMenu from "../../components/ui/SelectMenu";
import ToastNotice from "../../components/ui/ToastNotice";
import SiswaFormDrawer from "./SiswaFormDrawer";
import SiswaTable from "./SiswaTable";
import { deleteSiswa, listSiswa } from "./api";
import { parseValidationError } from "../../lib/validationError";
import { perPageOptions } from "../../lib/options";

const inputClass =
  "h-11 w-full rounded-full border border-ink/10 bg-white px-4 text-[13px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none";

export default function SiswaPage() {
  usePageTitle("Data Siswa | RuangMagang");

  const [search, setSearch] = useState("");
  const [kelas, setKelas] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [deletingTarget, setDeletingTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [notice, setNotice] = useState("");

  const debouncedSearch = useDebouncedValue(search);
  const debouncedKelas = useDebouncedValue(kelas);
  const debouncedJurusan = useDebouncedValue(jurusan);

  const fetcher = useCallback(
    () =>
      listSiswa({
        search: debouncedSearch.trim(),
        kelas: debouncedKelas.trim(),
        jurusan: debouncedJurusan.trim(),
        perPage,
        page,
      }),
    [debouncedSearch, debouncedKelas, debouncedJurusan, perPage, page],
  );

  const filterKey = [debouncedSearch.trim(), debouncedKelas.trim(), debouncedJurusan.trim(), perPage, page].join("|");
  const { data, loading, error, reload } = useApiResource(fetcher, {
    key: `siswa:${filterKey}`,
  });

  const items = data?.items ?? [];
  const meta = data?.meta ?? {};
  const total = meta.total ?? 0;
  const activePage = meta.current_page ?? page;
  const lastPage = meta.last_page ?? 1;
  const rowsPerPage = meta.per_page ?? perPage;
  const firstRow = total ? (activePage - 1) * rowsPerPage + 1 : 0;
  const lastRow = Math.min(activePage * rowsPerPage, total);
  const hasFilter = Boolean(search || kelas || jurusan);

  const resetFilter = () => {
    setSearch("");
    setKelas("");
    setJurusan("");
    setPage(1);
  };

  const handleSaved = (message) => {
    setEditingId(null);
    setNotice(message);
    reload();
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError("");

    try {
      await deleteSiswa(deletingTarget.id);
      setNotice(`Data ${deletingTarget.nama_lengkap} berhasil dihapus.`);
      setDeletingTarget(null);
      reload();
    } catch (caught) {
      setDeleteError(parseValidationError(caught).message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">Data master</p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Siswa
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {loading
              ? "Memuat data siswa..."
              : hasFilter
                ? `${total} siswa sesuai filter.`
                : `${total} siswa terdaftar di sistem.`}
          </p>
        </div>
      </div>

      <ToastNotice message={notice} onClose={() => setNotice("")} />

      <Panel
        title="Daftar siswa"
        description="Cari berdasarkan nama atau NIS, lalu ubah data melalui tombol aksi."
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
              placeholder="Cari nama atau NIS..."
              aria-label="Cari siswa"
              className={`${inputClass} pr-4 pl-10`}
            />
          </div>

          <input
            type="text"
            value={kelas}
            onChange={(event) => {
              setKelas(event.target.value);
              setPage(1);
            }}
            placeholder="Filter kelas"
            aria-label="Filter kelas"
            className={`${inputClass} lg:w-[160px]`}
          />

          <input
            type="text"
            value={jurusan}
            onChange={(event) => {
              setJurusan(event.target.value);
              setPage(1);
            }}
            placeholder="Filter jurusan"
            aria-label="Filter jurusan"
            className={`${inputClass} lg:w-[180px]`}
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
          <SiswaTable
            items={items}
            loading={loading}
            error={error}
            onEdit={setEditingId}
            onDelete={(siswa) => {
              setDeleteError("");
              setDeletingTarget(siswa);
            }}
            onRetry={reload}
          />
        </div>

        {!loading && !error && total > 0 && (
          <div className="mt-4 flex flex-col gap-3 border-t border-ink/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] font-semibold text-moss">
              Menampilkan {firstRow}–{lastRow} dari {total} siswa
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

      {editingId !== null && (
        <SiswaFormDrawer
          siswaId={editingId}
          onClose={() => setEditingId(null)}
          onSaved={handleSaved}
          onFotoUploaded={(message) => {
            setNotice(message);
            reload();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        title="Hapus data siswa?"
        description={
          deletingTarget
            ? `${deletingTarget.nama_lengkap} akan dihapus. Data yang sudah dihapus tidak dapat dikembalikan.`
            : ""
        }
        confirmLabel="Hapus siswa"
        pending={deleting}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={() => {
          if (!deleting) setDeletingTarget(null);
        }}
      />
    </div>
  );
}
