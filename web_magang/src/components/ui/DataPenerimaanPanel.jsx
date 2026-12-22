import { useState } from "react";
import {
  Briefcase,
  Building2,
  CalendarDays,
  FileText,
  Lock,
  MapPin,
  PenLine,
  Phone,
  UserRound,
} from "lucide-react";
import Panel from "./Panel";
import { formatTanggal } from "../../lib/format";

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-cream/80 text-moss">
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[10.5px] font-bold tracking-wide text-moss/70 uppercase">{label}</dt>
        <dd className="mt-0.5 text-[12.5px] font-semibold break-words text-ink">{value || "—"}</dd>
      </div>
    </div>
  );
}

function PanelSkeleton() {
  return (
    <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="h-11 animate-pulse rounded-xl bg-cream-deep/50" />
      ))}
    </div>
  );
}

function CompanyIdentity({ company }) {
  const [logoError, setLogoError] = useState(false);
  const name = company.name || "Perusahaan magang";
  const initial = name.charAt(0).toUpperCase();
  const title = company.position || name;

  return (
    <div className="mb-4 flex min-w-0 items-center gap-4">
      <span
        aria-hidden="true"
        className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-cream text-lg font-extrabold text-moss"
      >
        {company.logoUrl && !logoError ? (
          <img
            src={company.logoUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
            onError={() => setLogoError(true)}
          />
        ) : (
          initial
        )}
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold tracking-[0.12em] text-moss/70 uppercase">
          Perusahaan penerima
        </p>
        <p className="mt-1 break-words text-[17px] leading-snug font-extrabold tracking-tight text-ink">
          {title}
        </p>
        {company.position && company.name && (
          <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-moss">
            <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="break-words">{name}</span>
          </p>
        )}
      </div>
    </div>
  );
}

export default function DataPenerimaanPanel({
  data,
  company,
  companyLoading = false,
  companyError = null,
  onRetryCompany,
  companyMissing = false,
  loading = false,
  title = "Data penerimaan",
  description = "Tanggal magang, penandatangan surat, dan pembimbing yang tercatat.",
  emptyMessage = "Data penerimaan belum tersedia.",
  showInternal = false,
}) {
  return (
    <Panel title={title} description={description}>
      {company && <CompanyIdentity company={company} />}
      {companyLoading && (
        <p className="mb-4 rounded-xl bg-cream/60 px-3.5 py-3 text-[12px] font-semibold text-moss">
          Memuat identitas perusahaan...
        </p>
      )}
      {companyError && (
        <div
          role="alert"
          className="mb-4 flex flex-col gap-2 rounded-xl border border-amber-700/15 bg-amber-50 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-[12px] leading-relaxed text-amber-900">{companyError}</p>
          {onRetryCompany && (
            <button
              type="button"
              onClick={onRetryCompany}
              className="shrink-0 self-start rounded-full border border-amber-700/20 bg-white px-3 py-1.5 text-[11px] font-bold text-amber-900 sm:self-auto"
            >
              Coba lagi
            </button>
          )}
        </div>
      )}
      {companyMissing && (
        <p className="mb-4 rounded-xl border border-ink/5 bg-cream/60 px-3.5 py-3 text-[12px] leading-relaxed text-moss">
          Nama dan logo perusahaan belum tersedia pada data lamaran ini.
        </p>
      )}
      {loading ? (
        <PanelSkeleton />
      ) : !data ? (
        <div className="rounded-xl border border-dashed border-ink/10 bg-cream/50 px-4 py-6 text-center">
          <p className="text-[12.5px] leading-relaxed font-semibold text-moss">{emptyMessage}</p>
        </div>
      ) : (
        <>
          <dl className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
            <InfoItem
              icon={CalendarDays}
              label="Tanggal mulai"
              value={formatTanggal(data.tanggal_mulai)}
            />
            <InfoItem
              icon={CalendarDays}
              label="Tanggal selesai"
              value={formatTanggal(data.tanggal_selesai)}
            />
            <InfoItem
              icon={PenLine}
              label="Nama penandatangan"
              value={data.nama_penandatangan}
            />
            <InfoItem
              icon={Briefcase}
              label="Jabatan penandatangan"
              value={data.jabatan_penandatangan}
            />
            <InfoItem icon={MapPin} label="Lokasi surat" value={data.lokasi_surat} />
            <InfoItem icon={UserRound} label="Nama pembimbing" value={data.nama_pembimbing} />
            <InfoItem icon={Phone} label="Kontak pembimbing" value={data.kontak_pembimbing} />
          </dl>

          {data.catatan_surat && (
            <div className="mt-4 rounded-xl bg-cream/70 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wide text-moss/70 uppercase">
                <FileText className="size-3" aria-hidden="true" />
                Catatan pada surat
              </p>
              <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-ink/85">
                {data.catatan_surat}
              </p>
            </div>
          )}

          {showInternal && data.catatan_internal && (
            <div className="mt-3 rounded-xl border border-amber-700/15 bg-amber-50 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wide text-amber-800 uppercase">
                <Lock className="size-3" aria-hidden="true" />
                Catatan internal perusahaan
              </p>
              <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-amber-900/85">
                {data.catatan_internal}
              </p>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}
