import { CircleAlert, UserRound } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import Panel from "../../components/ui/Panel";
import StatusPill from "../../components/ui/StatusPill";
import { formatTanggal } from "../../lib/format";

const labelJenisKelamin = {
  L: "Laki-laki",
  P: "Perempuan",
  "laki-laki": "Laki-laki",
  "perempuan": "Perempuan",
  male: "Laki-laki",
  female: "Perempuan",
};

function tanggalLahir(value) {
  if (!value) return "";

  return formatTanggal(String(value).slice(0, 10));
}

function initialOf(nama) {
  return (nama ?? "?").charAt(0).toUpperCase();
}

export default function ProfilPelamar({ siswa }) {
  const data = siswa?.data;
  const akademik = data?.akademik ?? {};
  const nama = data?.nama_lengkap ?? data?.nama;
  const kelas = data?.kelas ?? akademik.kelas;
  const jurusan = data?.jurusan ?? akademik.jurusan;
  const asalSekolah = data?.asal_sekolah ?? akademik.sekolah;
  const tahunAjaran = data?.tahun_ajaran ?? akademik.tahun_ajaran;

  if (!data) {
    return (
      <Panel title="Profil pelamar">
        <EmptyState
          icon={UserRound}
          title="Data pelamar tidak tersedia"
          description="Profil pelamar belum dapat ditampilkan pada lamaran ini."
        />
      </Panel>
    );
  }

  const tempatTanggalLahir = [data.tempat_lahir, tanggalLahir(data.tanggal_lahir)]
    .filter(Boolean)
    .join(", ");

  const identitas = [
    { label: "NIS", value: data.nis },
    { label: "NISN", value: data.nisn },
    { label: "Kelas", value: kelas },
    { label: "Jurusan", value: jurusan },
    {
      label: "Jenis kelamin",
      value: labelJenisKelamin[data.jenis_kelamin] ?? data.jenis_kelamin,
    },
    { label: "Tempat, tanggal lahir", value: tempatTanggalLahir },
    { label: "No. telepon", value: data.no_telepon },
    { label: "Email", value: data.email },
    { label: "Asal sekolah", value: asalSekolah },
    { label: "Tahun ajaran", value: tahunAjaran },
  ];

  const belumLengkap = Array.isArray(siswa.belum_lengkap) ? siswa.belum_lengkap : [];

  return (
    <Panel
      title="Profil pelamar"
      action={
        <StatusPill tone={siswa.lengkap ? "success" : "warning"}>
          {siswa.lengkap ? "Profil lengkap" : "Belum lengkap"}
        </StatusPill>
      }
    >
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-600 to-leaf text-[16px] font-extrabold text-white">
          {initialOf(nama)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[14px] font-extrabold text-ink">{nama || "—"}</p>
          <p className="mt-0.5 text-[11.5px] font-semibold text-moss">
            {[kelas, jurusan].filter(Boolean).join(" • ") || "Kelas dan jurusan belum diisi"}
          </p>
        </div>
      </div>

      <dl className="mt-4 grid gap-x-4 gap-y-3 sm:grid-cols-2">
        {identitas.map((item) => (
          <div key={item.label}>
            <dt className="text-[10.5px] font-bold tracking-wide text-moss/70 uppercase">
              {item.label}
            </dt>
            <dd className="mt-0.5 text-[12.5px] font-semibold text-ink">{item.value || "—"}</dd>
          </div>
        ))}

        <div className="sm:col-span-2">
          <dt className="text-[10.5px] font-bold tracking-wide text-moss/70 uppercase">Alamat</dt>
          <dd className="mt-0.5 text-[12.5px] leading-relaxed font-semibold text-ink">
            {data.alamat || "—"}
          </dd>
        </div>
      </dl>

      {belumLengkap.length > 0 && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-3 ring-1 ring-amber-700/15">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="text-[11.5px] font-bold text-amber-900">Profil belum lengkap</p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-amber-800">
              {belumLengkap.join(", ")}
            </p>
          </div>
        </div>
      )}
    </Panel>
  );
}
