import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CircleAlert,
  History,
  RefreshCw,
  Search,
  Undo2,
} from "lucide-react";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import ProfilSiswaNotice from "../../components/ui/ProfilSiswaNotice";
import SelectMenu from "../../components/ui/SelectMenu";
import StatusPill from "../../components/ui/StatusPill";
import ToastNotice from "../../components/ui/ToastNotice";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { formatWaktu } from "../../lib/format";
import { pesanErrorRamah } from "../../lib/errorMessage";
import { isProfilSiswaBelumLengkapError } from "../../lib/profilSiswa";
import { parseValidationError } from "../../lib/validationError";
import { batalLamaran, getRiwayatLamaran } from "./api";
import {
  riwayatStatusLabel,
  riwayatStatusOptions,
  riwayatStatusTones,
} from "./constants";

const inputClass =
  "h-11 w-full rounded-full border border-ink/10 bg-white px-4 text-[13px] text-ink transition placeholder:text-moss/50 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 focus:outline-none";

const urutanOptions = [
  { value: "terbaru", label: "Terbaru dikirim dulu" },
  { value: "terlama", label: "Terlama dikirim dulu" },
];

function Skeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="h-[108px] animate-pulse rounded-2xl bg-white/60" />
      ))}
    </div>
  );
}

function FooterButton({ disabled, onClick, children }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

export default function RiwayatPage() {
  usePageTitle("Riwayat lamaran | RuangMagang");

  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [urutan, setUrutan] = useState("terbaru");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [batalError, setBatalError] = useState("");
  const [batalPendingId, setBatalPendingId] = useState(null);
  const [batalTarget, setBatalTarget] = useState(null);

  const params = useMemo(
    () => ({ q: q.trim(), status, urutan, page: Math.max(1, page) }),
    [q, status, urutan, page],
  );

  const resourceKey = `peserta:lamaran:riwayat:${JSON.stringify(params)}`;
  const fetchRiwayat = useCallback(() => getRiwayatLamaran(params), [params]);
  const { data, loading, error, reload } = useApiResource(fetchRiwayat, {
    key: resourceKey,
  });

  const riwayat = useMemo(() => (data?.items ?? []).filter(Boolean), [data]);
  const profilBelumLengkap = isProfilSiswaBelumLengkapError(error);
  const meta = data?.meta ?? null;
  const terakhir = Math.max(1, Number(meta?.terakhir ?? meta?.last_page ?? 1));
  const halamanAktif = Math.max(1, Number(meta?.halaman ?? meta?.page ?? page));
  const total = Number(meta?.total ?? riwayat.length) || 0;
  const hasFilter = Boolean(q.trim() || status);
  const hasBatal = riwayat.some((item) => item.bisa_dibatalkan);

  const ubahHalaman = (delta) => {
    setPage((sebelumnya) => Math.min(Math.max(sebelumnya + delta, 1), terakhir));
  };

  const batal = async (id) => {
    if (batalPendingId) return;

    setBatalPendingId(id);
    setBatalError("");

    try {
      const payload = await batalLamaran(id);
      setNotice(payload?.message ?? "Lamaran dibatalkan.");
      setBatalTarget(null);
      reload();
    } catch (err) {
      const gagalServer = Number(err?.response?.status) >= 500;

      setBatalError(
        gagalServer
          ? "Lamaran belum bisa dibatalkan saat ini. Silakan coba lagi beberapa saat lagi."
          : parseValidationError(err).message,
      );
    } finally {
      setBatalPendingId(null);
    }
  };

  const bukaBatal = (item) => {
    setBatalError("");
    setBatalTarget(item);
  };

  const tutupBatal = () => {
    if (batalPendingId) return;

    setBatalError("");
    setBatalTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
            Area siswa
          </p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Riwayat lamaran
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {loading
              ? "Memuat riwayat lamaran..."
              : error
                ? profilBelumLengkap
                  ? "Lengkapi profil untuk melihat riwayat lamaran."
                  : "Riwayat lamaran belum dapat dimuat."
                : `${total} lamaran${hasFilter ? " sesuai filter" : " tercatat"}.`}
          </p>
        </div>
      </div>

      <ToastNotice message={notice} onClose={() => setNotice("")} />

      {!profilBelumLengkap && (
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
              placeholder="Cari posisi lowongan..."
              aria-label="Cari riwayat lamaran"
              className={`${inputClass} pr-4 pl-10`}
            />
          </div>

          <SelectMenu
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={riwayatStatusOptions}
            ariaLabel="Filter status lamaran"
            className="lg:w-[190px]"
          />

          <SelectMenu
            value={urutan}
            onChange={setUrutan}
            options={urutanOptions}
            ariaLabel="Urutkan riwayat lamaran"
            className="lg:w-[190px]"
          />
        </div>
      )}

      {batalError && (
        <div className="rounded-2xl border border-red-600/15 bg-red-50 px-4 py-3">
          <p className="flex items-start gap-2 text-[12.5px] leading-relaxed font-semibold text-red-800">
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {batalError}
          </p>
        </div>
      )}

      {loading ? (
        <Skeleton />
      ) : error ? (
        profilBelumLengkap ? (
          <ProfilSiswaNotice description="Riwayat lamaran akan tersedia setelah profil siswa dibuat dan disimpan." />
        ) : (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-700/15 bg-amber-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-start gap-3">
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="text-[13.5px] font-extrabold text-amber-900">
                  Riwayat lamaran gagal dimuat
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-amber-800">
                  {pesanErrorRamah(
                    error?.response?.data?.message ?? error?.message,
                    "Periksa koneksi ke server lalu coba lagi.",
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={reload}
              className="shrink-0 self-start rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900 sm:self-auto"
            >
              Coba lagi
            </button>
          </div>
        )
      ) : riwayat.length === 0 ? (
        <EmptyState
          title={hasFilter ? "Belum ada riwayat yang cocok" : "Belum ada riwayat lamaran"}
          description={
            hasFilter
              ? "Coba ubah kata kunci atau filter status."
              : "Riwayat lamaran akan muncul disini setelah Anda mengirimkan lamaran magang."
          }
        />
      ) : (
        <div className="space-y-3">
          {riwayat.map((item) => {
            const tone = riwayatStatusTones[item.status] ?? "neutral";
            const label = item.status_label ?? riwayatStatusLabel[item.status] ?? item.status ?? "—";
            const perusahaan = item.lowongan?.perusahaan ?? "—";
            const posisi = item.lowongan?.posisi ?? "Lowongan magang";
            const isPending = batalPendingId === item.id;

            return (
              <article
                key={item.id}
                className="flex flex-col gap-3 rounded-[22px] border border-ink/10 bg-white p-4 shadow-[0_1px_2px_rgba(10,28,19,0.05)] sm:p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-[14px] leading-snug font-extrabold text-ink">
                        {posisi}
                      </h3>
                      <StatusPill tone={tone}>{label}</StatusPill>
                    </div>

                    <p className="mt-1 text-[12.5px] font-semibold text-ink/75">{perusahaan}</p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-moss">
                        <CalendarDays
                          className="size-3.5 shrink-0 text-moss/70"
                          aria-hidden="true"
                        />
                        Dikirim {formatWaktu(item.tanggal_daftar)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-moss">
                        <RefreshCw className="size-3.5 shrink-0 text-moss/70" aria-hidden="true" />
                        Diperbarui {formatWaktu(item.diperbarui)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 sm:mt-0.5">
                    {item.bisa_dibatalkan && (
                      <button
                        type="button"
                        onClick={() => bukaBatal(item)}
                        disabled={isPending}
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-600/20 bg-red-50 px-3.5 py-1.5 text-[11.5px] font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Undo2 className="size-3" aria-hidden="true" />
                        {isPending ? "Membatalkan..." : "Batalkan"}
                      </button>
                    )}

                    <Link
                      to={`/siswa/lamaran/${item.id}/timeline`}
                      className="group inline-flex items-center gap-2 rounded-full border border-leaf/25 bg-sprout/60 px-4 py-2 text-[12px] font-bold text-forest transition-colors hover:border-leaf/40 hover:bg-sprout focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf/40"
                    >
                      Lihat timeline
                      <ArrowRight
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>

                {item.catatan && (
                  <p
                    className={`w-full rounded-xl border px-3 py-2 text-[12px] leading-relaxed break-words ${
                      tone === "danger"
                        ? "border-red-600/15 bg-red-50 text-red-900"
                        : "border-amber-700/15 bg-amber-50 text-amber-900"
                    }`}
                  >
                    <span className="font-bold">Catatan: </span>
                    <span className="font-medium">{item.catatan}</span>
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {!loading && !error && riwayat.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-ink/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] font-bold text-moss">
            Halaman {halamanAktif} / {terakhir} · {total} item
          </p>
          <div className="flex items-center gap-2">
            <FooterButton onClick={() => ubahHalaman(-1)} disabled={halamanAktif <= 1}>
              &larr; Sebelumnya
            </FooterButton>
            <FooterButton onClick={() => ubahHalaman(1)} disabled={halamanAktif >= terakhir}>
              Berikutnya &rarr;
            </FooterButton>
          </div>
        </div>
      )}

      {!loading && !error && total > 0 && hasBatal && (
        <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-moss/70">
          <History className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Hanya lamaran dengan status “Menunggu konfirmasi” yang bisa dibatalkan.
        </p>
      )}

      {batalTarget && (
        <ConfirmDialog
          open
          title="Batalkan lamaran ini?"
          description={`Lamaran untuk ${
            batalTarget.lowongan?.posisi ?? "lowongan ini"
          } di ${
            batalTarget.lowongan?.perusahaan ?? "perusahaan tujuan"
          } akan dibatalkan. Anda dapat melamar ulang selama lowongan masih dibuka.`}
          confirmLabel="Batalkan lamaran"
          pendingLabel="Membatalkan..."
          pending={Boolean(batalPendingId)}
          error={batalError}
          tone="danger"
          icon={Undo2}
          onConfirm={() => batal(batalTarget.id)}
          onClose={tutupBatal}
        />
      )}
    </div>
  );
}
