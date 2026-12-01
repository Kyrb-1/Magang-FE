import { useState } from "react";
import { AtSign, CircleAlert, Mail, ShieldCheck, UserRound } from "lucide-react";
import Panel from "../../components/ui/Panel";
import StatusPill from "../../components/ui/StatusPill";
import ToastNotice from "../../components/ui/ToastNotice";
import useApiResource from "../../hooks/useApiResource";
import usePageTitle from "../../hooks/usePageTitle";
import { roleLabels } from "../data";
import EmailForm from "./EmailForm";
import PasswordForm from "./PasswordForm";
import { getProfilAdmin } from "./api";

const fetchProfil = () => getProfilAdmin();

function ProfilSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, index) => (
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
  usePageTitle("Profil Admin | RuangMagang");

  const { data, loading, error, reload } = useApiResource(fetchProfil, {
    key: "admin:profil",
  });
  const [notice, setNotice] = useState("");

  const handleEmailSaved = (message) => {
    setNotice(message);
    reload();
  };

  const role = roleLabels[data?.role] ?? data?.role ?? "Administrator";
  const initial = (data?.name ?? "A").charAt(0).toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-moss/70 uppercase">
            Dasbor admin
          </p>
          <h1 className="mt-1 text-[1.7rem] leading-tight font-extrabold tracking-[-0.03em] text-ink">
            Profil admin
          </h1>
          <p className="mt-1.5 text-[13px] text-moss">
            Kelola informasi akun dan keamanan akses dasbor administrator.
          </p>
        </div>
      </div>
      <ToastNotice message={notice} onClose={() => setNotice("")} />

      {error ? (
        <div className="rounded-2xl border border-amber-700/15 bg-amber-50 px-5 py-6 text-center">
          <CircleAlert className="mx-auto size-6 text-amber-700" aria-hidden="true"/>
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
        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <Panel
            title="Informasi akun"
            description="Data akun admin yang sedang Anda gunakan."
          >
            {loading ? (
              <ProfilSkeleton />
            ) : (
              <>
                <div className="flex items-center gap-3 rounded-2xl border border-ink/5 bg-cream/60 p-3.5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-600 to-leaf text-base font-extrabold text-white">
                    {initial}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-extrabold text-ink">
                      {data?.name ?? "Administrator"}
                    </p>
                    <div className="mt-1">
                      <StatusPill tone="success">{role}</StatusPill>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <InfoLine icon={UserRound} label="Nama lengkap" value={data?.name} />
                  <InfoLine icon={Mail} label="Email" value={data?.email} />
                  <InfoLine icon={AtSign} label="Username" value={data?.username} />
                  <InfoLine icon={ShieldCheck} label="Peran" value={role} />
                </div>

                <p className="mt-3 text-[11.5px] leading-relaxed text-moss">
                  Username admin dikelola melalui sistem. Email dapat diperbarui pada panel Ubah
                  email di samping.
                </p>
              </>
            )}
          </Panel>
          
          <div className="space-y-5">
            <Panel
              title="Ubah email"
              description="Perbarui email login admin. Konfirmasi dengan password saat ini."
            >
              {loading ? (
                <ProfilSkeleton />
              ) : (
                <EmailForm currentEmail={data?.email} onSaved={handleEmailSaved} />
              )}
            </Panel>

            <Panel
              title="Keamanan akun"
              description="Ganti kata sandi secara berkala untuk menjaga keamanan dasbor."
            >
              {loading ? (
                <ProfilSkeleton />
              ) : (
                <PasswordForm onSaved={setNotice} />
              )}
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}
