import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import FormAlert from "../../Auth/components/FormAlert";
import PasswordField from "../../Auth/components/PasswordField";
import { parseValidationError } from "../../lib/validationError";
import { simpanProfilPeserta } from "./api";

const initialValues = {
  password_lama: "",
  password: "",
  password_confirmation: "",
};

const fieldIds = {
  password_lama: "peserta-password-lama",
  password: "peserta-password-baru",
  password_confirmation: "peserta-password-konfirmasi",
};

const fieldLabels = {
  password_lama: "Kata sandi saat ini",
  password: "Kata sandi baru",
  password_confirmation: "Konfirmasi kata sandi",
};

export default function PasswordForm({ onSaved }) {
  const [values, setValues] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current,
    );
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const errors = {};

    if (!values.password_lama) {
      errors.password_lama = "Kata sandi saat ini wajib diisi.";
    }

    if (!values.password) {
      errors.password = "Kata sandi baru wajib diisi.";
    } else if (values.password.length < 8) {
      errors.password = "Kata sandi baru minimal 8 karakter.";
    }

    if (!values.password_confirmation) {
      errors.password_confirmation = "Konfirmasi kata sandi baru wajib diisi.";
    } else if (values.password_confirmation !== values.password) {
      errors.password_confirmation = "Konfirmasi kata sandi baru tidak cocok.";
    }

    setFieldErrors(errors);
    setFormError("");

    if (Object.keys(errors).length > 0) return;

    setSaving(true);

    try {
      const payload = await simpanProfilPeserta(values);
      setValues(initialValues);
      setFieldErrors({});
      onSaved(payload?.message ?? "Kata sandi berhasil diperbarui.");
    } catch (error) {
      const parsed = parseValidationError(error);
      const errorsDariServer = Object.fromEntries(
        Object.entries(parsed.fields).filter(([field]) => field in fieldLabels),
      );

      setFieldErrors(errorsDariServer);

      if (Object.keys(errorsDariServer).length === 0) {
        setFormError(parsed.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <FormAlert>{formError}</FormAlert>
      {Object.entries(fieldLabels).map(([field, label]) => (
        <PasswordField
          key={field}
          id={fieldIds[field]}
          label={label}
          autoComplete={field === "password_lama" ? "current-password" : "new-password"}
          placeholder={field === "password" ? "Minimal 8 karakter" : ""}
          value={values[field]}
          onChange={(event) => updateField(field, event.target.value)}
          error={fieldErrors[field]}
        />
      ))}
      <button
        type="submit"
        disabled={saving}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-leaf px-5 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {saving ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <ShieldCheck className="size-4" aria-hidden="true" />
        )}
        {saving ? "Menyimpan..." : "Perbarui kata sandi"}
      </button>
    </form>
  );
}
