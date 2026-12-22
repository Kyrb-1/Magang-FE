import { useMemo, useState } from "react";
import { CircleAlert, Info } from "lucide-react";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import ProfilSiswaNotice from "../../components/ui/ProfilSiswaNotice";
import ToastNotice from "../../components/ui/ToastNotice";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { isProfilSiswaBelumLengkapError } from "../../lib/profilSiswa";
import { pesanErrorRamah } from "../../lib/errorMessage";
import { hapusDokumen, listDokumen, pesanKesalahan } from "./api";
import { jenisDokumen } from "./constants";
import DokumenCard from "./DokumenCard";

const fetchDokumen = () => listDokumen();

function CardSkeleton() {
  return (
    <div className="h-[300px] animate-pulse rounded-[22px] bg-white/60" />
  );
}

export default function DokumenPage() {
  usePageTitle("Dokumen | RuangMagang");

  const { data, loading, error, reload } = useApiResource(fetchDokumen, {
    key: "peserta:dokumen",
  });

  const [notice, setNotice] = useState("");
  const [targetHapus, setTargetHapus] = useState(null);
  const [menghapus, setMenghapus] = useState(false);
  const [hapusError, setHapusError] = useState("");

  const items = useMemo(() => (data ?? []).filter((dokumen) => dokumen?.jenis), [data]);
  const perJenis = useMemo(
    () => new Map(items.map((dokumen) => [dokumen.jenis, dokumen])),
    [items],
  );

  const jumlahTerunggah = jenisDokumen.filter((item) => perJenis.has(item.jenis)).length;
  const profilBelumLengkap = isProfilSiswaBelumLengkapError(error);

  const handleBerubah = (pesan) => {
    setNotice(pesan);
    reload();
  };

  const handleHapus = (item) => {
    setHapusError("");
    setTargetHapus(item);
  };

  const dokumenTarget = targetHapus ? perJenis.get(targetHapus.jenis) : null;

  const konfirmasiHapus = async () => {
    if (!targetHapus) return;

    setMenghapus(true);
    setHapusError("");

    try {
      await hapusDokumen(targetHapus.jenis);
      setNotice(`${targetHapus.label} berhasil dihapus.`);
      setTargetHapus(null);
      reload();
    } catch (err) {
      setHapusError(
        await pesanKesalahan(err, `${targetHapus.label} gagal dihapus. Coba lagi.`),
      );
    } finally {
      setMenghapus(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
            Area siswa
          </p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Dokumen
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            {loading
              ? "Memuat dokumen..."
              : error
                ? profilBelumLengkap
                  ? "Lengkapi profil untuk mengelola dokumen."
                  : "Dokumen belum dapat dimuat."
                : `${jumlahTerunggah} dari ${jenisDokumen.length} dokumen sudah diunggah.`}
          </p>
        </div>
      </div>

      {!profilBelumLengkap && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3">
          <Info className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden="true" />
          <p className="text-[12.5px] leading-relaxed text-moss">
            Mengunggah berkas dengan jenis yang sama akan menggantikan berkas sebelumnya. Berkas
            dapat diunduh kembali kapan saja.
          </p>
        </div>
      )}

      <ToastNotice message={notice} onClose={() => setNotice("")} />

      {error ? (
        profilBelumLengkap ? (
          <ProfilSiswaNotice description="Buat dan simpan profil siswa terlebih dahulu. Setelah itu, dokumen yang perlu diunggah akan tersedia." />
        ) : (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-700/15 bg-amber-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-start gap-3">
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="text-[13.5px] font-extrabold text-amber-900">Dokumen gagal dimuat</p>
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
      ) : loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : jenisDokumen.length === 0 ? (
        <EmptyState
          title="Belum ada jenis dokumen"
          description="Jenis dokumen akan muncul di sini setelah ditambahkan oleh admin."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {jenisDokumen.map((item) => (
            <DokumenCard
              key={item.jenis}
              item={item}
              dokumen={perJenis.get(item.jenis) ?? null}
              onChanged={handleBerubah}
              onHapus={handleHapus}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(targetHapus)}
        title={`Hapus ${targetHapus?.label ?? "dokumen"}?`}
        description={
          dokumenTarget
            ? `Berkas "${dokumenTarget.nama_file}" akan dihapus dari akun Anda. Tindakan ini tidak dapat dibatalkan.`
            : "Berkas akan dihapus dari akun Anda. Tindakan ini tidak dapat dibatalkan."
        }
        confirmLabel={`Hapus ${targetHapus?.label ?? "dokumen"}`}
        pendingLabel="Menghapus..."
        pending={menghapus}
        error={hapusError}
        onConfirm={konfirmasiHapus}
        onClose={() => {
          if (menghapus) return;

          setTargetHapus(null);
          setHapusError("");
        }}
      />
    </div>
  );
}
