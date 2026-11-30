import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import FormAlert from "../../Auth/components/FormAlert";
import PasswordField from "../../Auth/components/PasswordField";
import { parseValidationError } from "../../lib/validationError";
import { ubahPasswordPerusahaan } from "../api";
import { validatePasswordChange } from "./validation";

const initialValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const fieldIds = {
  currentPassword: "perusahaan-current-password",
  newPassword: "perusahaan-new-password",
  confirmPassword: "perusahaan-confirm-password",
};

const serverFieldMap = {
  password_lama: "currentPassword",
  password: "newPassword",
  password_confirmation: "confirmPassword",
};

export default function PasswordForm({ onSaved }) {
  const [values, setValues] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validatePasswordChange(values);
    setFieldErrors(nextErrors);
    setFormError("");

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const payload = await ubahPasswordPerusahaan(values);
      setValues(initialValues);
      onSaved(payload?.message ?? "Kata sandi berhasil diperbarui.");
    } catch (error) {
      const parsed = parseValidationError(error);
      const mapped = {};

      Object.entries(parsed.fields).forEach(([field, message]) => {
        const target = serverFieldMap[field];
        if (target) mapped[target] = message;
      });

      setFieldErrors(mapped);

      if (Object.keys(mapped).length === 0) {
        setFormError(parsed.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormAlert>{formError}</FormAlert>

      <PasswordField
        id={fieldIds.currentPassword}
        label="Kata sandi saat ini"
        autoComplete="current-password"
        placeholder="Masukkan kata sandi saat ini"
        value={values.currentPassword}
        onChange={(event) => updateField("currentPassword", event.target.value)}
        error={fieldErrors.currentPassword}
      />

      <PasswordField
        id={fieldIds.newPassword}
        label="Kata sandi baru"
        autoComplete="new-password"
        placeholder="Minimal 8 karakter"
        value={values.newPassword}
        onChange={(event) => updateField("newPassword", event.target.value)}
        error={fieldErrors.newPassword}
      />

      <PasswordField
        id={fieldIds.confirmPassword}
        label="Ulangi kata sandi baru"
        autoComplete="new-password"
        placeholder="Masukkan ulang kata sandi baru"
        value={values.confirmPassword}
        onChange={(event) => updateField("confirmPassword", event.target.value)}
        error={fieldErrors.confirmPassword}
      />

      <button
        type="submit"
        disabled={saving}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 to-leaf px-5 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_26px_-16px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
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
