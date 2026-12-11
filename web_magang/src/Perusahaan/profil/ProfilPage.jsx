import { useState } from "react";
import {
  AtSign,
  CircleAlert,
  Mail,
} from "lucide-react";
import Panel from "../../components/ui/Panel";
import ToastNotice from "../../components/ui/ToastNotice";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { getProfilPerusahaan } from "../api";
import DeleteAccountForm from "./DeleteAccountForm";
import EmailForm from "./EmailForm";
import PasswordForm from "./PasswordForm";
import ProfilForm from "./ProfilForm";

const fetchProfil = () => getProfilPerusahaan();

function FormSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 7 }).map((_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-2xl bg-cream-deep/50" />
      ))}
    </div>
  );
}

function InfoLine({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5 border-b border-ink/5 py-2.5 last:border-0 last:pb-0">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-cream-deep/70 text-moss">
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[10.5px] font-semibold tracking-wide text-moss/80 uppercase">{label}</p>
        <p className="truncate text-[12.5px] font-bold text-ink">{value || "—"}</p>
      </div>
    </div>
  );
}

export default function ProfilPage() {
  usePageTitle("Profil Perusahaan | RuangMagang");

  const { data, loading, error, reload } = useApiResource(fetchProfil, {
    key: "perusahaan:profil",
  });

  const [notice, setNotice] = useState("");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
            Dasbor perusahaan
          </p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Profil perusahaan
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            Informasi ini tampil pada lowongan yang Anda publikasikan.
          </p>
        </div>
      </div>

      <ToastNotice message={notice} onClose={() => setNotice("")} />

      {error ? (
        <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
          <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true" />
          <p className="mt-2 text-[13.5px] font-extrabold text-amber-900">Profil gagal dimuat</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-amber-800">
            Periksa koneksi ke server lalu coba lagi.
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 rounded-full border border-amber-700/20 bg-white px-4 py-2 text-[12px] font-bold text-amber-900"
          >
            Coba lagi
          </button>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_0.6fr]">
          <Panel
            title="Informasi perusahaan"
            description="Nama dan logo ikut tersinkron ke semua lowongan Anda."
          >
            {loading ? (
              <FormSkeleton />
            ) : (
              <ProfilForm
                profil={data}
                onSaved={(pesan) => {
                  setNotice(pesan);
                  reload();
                }}
                onLogoUploaded={(pesan) => {
                  setNotice(pesan);
                  reload();
                }}
              />
            )}
          </Panel>

          <div className="space-y-5">
            <Panel title="Akun login">
              {loading ? (
                <div className="h-24 animate-pulse rounded-xl bg-cream-deep/50" />
              ) : (
                <div>
                  <InfoLine icon={Mail} label="Email" value={data?.akun?.email} />
                  <InfoLine icon={AtSign} label="Username" value={data?.akun?.username} />
                  <p className="mt-3 text-[11.5px] leading-relaxed text-moss">
                    Username tidak dapat diubah. Email dapat diganti melalui formulir di bawah.
                  </p>
                  <div className="mt-4 border-t border-ink/5 pt-4">
                    <EmailForm
                      currentEmail={data?.akun?.email ?? ""}
                      onSaved={(pesan) => {
                        setNotice(pesan);
                        reload();
                      }}
                    />
                  </div>
                </div>
              )}
            </Panel>

            <Panel
              title="Keamanan akun"
              description="Ganti kata sandi secara berkala untuk menjaga keamanan dasbor."
            >
              {loading ? (
                <div className="h-24 animate-pulse rounded-xl bg-cream-deep/50" />
              ) : (
                <PasswordForm onSaved={setNotice} />
              )}
            </Panel>

            <Panel
              title="Hapus akun perusahaan"
              description="Hapus akun dan data perusahaan secara permanen."
            >
              <DeleteAccountForm />
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}
