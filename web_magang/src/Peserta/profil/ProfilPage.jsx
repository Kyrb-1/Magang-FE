import { useMemo, useState } from "react";
import { CircleAlert } from "lucide-react";
import ToastNotice from "../../components/ui/ToastNotice";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import useSession from "../../hooks/useSession";
import { updateSessionUser } from "../../lib/session";
import { getProfilPeserta, resolveFotoProfil } from "./api";
import ProfilForm from "./ProfilForm";
import { gabungProfilDanDraft, normalisasiProfil, sudahPunyaProfil } from "./constants";
import {
  bacaDraftFoto,
  bacaDraftProfil,
  simpanDraftFoto,
  simpanDraftProfil,
} from "./storage";

const fetchProfil = () => getProfilPeserta();

function FormSkeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
      <div className="h-[520px] animate-pulse rounded-[22px] bg-white/60" />
      <div className="space-y-5">
        <div className="h-40 animate-pulse rounded-[22px] bg-white/60" />
        <div className="h-48 animate-pulse rounded-[22px] bg-white/60" />
      </div>
    </div>
  );
}

export default function ProfilPage() {
  usePageTitle("Profil siswa | RuangMagang");

  const session = useSession();
  const { data, loading, error, reload } = useApiResource(fetchProfil, {
    key: "peserta:profil",
  });

  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState(() => bacaDraftProfil(session));
  const [fotoDraft, setFotoDraft] = useState(() => bacaDraftFoto(session));

  const profil = useMemo(() => normalisasiProfil(data), [data]);
  const nilaiAwal = useMemo(() => gabungProfilDanDraft(profil, draft), [profil, draft]);
  const fotoServer = useMemo(() => resolveFotoProfil(profil), [profil]);

  const notFound = error?.response?.status === 404;
  const hasProfil = sudahPunyaProfil(profil);
  const identitasProfil = profil?.id ?? profil?.nis ?? profil?.nisn ?? "tersimpan";
  const key = hasProfil ? `profil-${identitasProfil}` : "baru";
  const emailAkun = profil?.akun?.email ?? profil?.email ?? session?.user?.email ?? "";
  const usernameAkun = profil?.akun?.username ?? profil?.username ?? session?.user?.username ?? "";
  const pesanError =
    error?.response?.data?.message ??
    "Profil gagal dimuat. Periksa koneksi ke server lalu coba lagi.";

  const handleSaved = (pesan, values) => {
    if (values) {
      simpanDraftProfil(session, values);
      setDraft(values);
      updateSessionUser({ name: values.nama_lengkap });
    }
    setNotice(pesan);
    reload();
  };

  const handleFotoTersimpan = (dataUrl, fotoUrl) => {
    if (dataUrl) {
      setFotoDraft(dataUrl);
      simpanDraftFoto(session, dataUrl);
    }

    if (fotoUrl || dataUrl) {
      updateSessionUser({ foto_url: fotoUrl ?? dataUrl });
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
            Profil siswa
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            Data ini dipakai saat mengirim lamaran magang.
          </p>
        </div>
      </div>

      <ToastNotice message={notice} onClose={() => setNotice("")} />

      {loading ? (
        <FormSkeleton />
      ) : error && !notFound ? (
        <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
          <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
          <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">Profil gagal dimuat</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">{pesanError}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
          >
            Coba lagi
          </button>
        </div>
      ) : (
        <ProfilForm
          key={key}
          hasProfil={hasProfil}
          initialValues={nilaiAwal}
          fotoServer={fotoServer}
          fotoDraft={fotoDraft}
          emailAkun={emailAkun}
          usernameAkun={usernameAkun}
          onSaved={handleSaved}
          onFotoTersimpan={handleFotoTersimpan}
        />
      )}
    </div>
  );
}
