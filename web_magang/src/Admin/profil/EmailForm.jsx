import { useState } from "react";
import { Loader2, Mail } from "lucide-react";
import FormAlert from "../../Auth/components/FormAlert";
import PasswordField from "../../Auth/components/PasswordField";
import TextField from "../../Auth/components/TextField";
import { getSession, saveSession } from "../../lib/session";
import { parseValidationError } from "../../lib/validationError";
import { ubahEmailAdmin } from "./api";
import { validateEmailChange } from "./validation";

const fieldIds = {
  email: "admin-email",
  password: "admin-email-password",
};

const serverFieldMap = {
  email: "email",
  password: "password",
};

function simpanEmailSesi(email) {
  const session = getSession();

  if (!session?.token) return;

  saveSession({ token: session.token, user: { ...session.user, email } });
}

export default function EmailForm({ currentEmail = "", onSaved }) {
  const [values, setValues] = useState({ email: currentEmail, password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateEmailChange(values, currentEmail);
    setFieldErrors(nextErrors);
    setFormError("");

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const payload = await ubahEmailAdmin(values);
      const email = payload?.data?.email ?? values.email.trim();

      simpanEmailSesi(email);
      setValues({ email, password: "" });
      onSaved(payload?.message ?? "Email admin berhasil diperbarui.");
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

      <TextField
        id={fieldIds.email}
        type="email"
        label="Email baru"
        icon={Mail}
        autoComplete="email"
        placeholder="nama@email.com"
        value={values.email}
        onChange={(event) => updateField("email", event.target.value)}
        error={fieldErrors.email}
        hint="Gunakan email aktif. Email ini dipakai untuk masuk ke dasbor admin."
      />

      <PasswordField
        id={fieldIds.password}
        label="Password saat ini"
        autoComplete="current-password"
        placeholder="Masukkan password untuk konfirmasi"
        value={values.password}
        onChange={(event) => updateField("password", event.target.value)}
        error={fieldErrors.password}
      />

      <button
        type="submit"
        disabled={saving}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-700/20 bg-emerald-50 px-5 py-2.5 text-[12.5px] font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {saving ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Mail className="size-4" aria-hidden="true" />
        )}
        {saving ? "Menyimpan..." : "Perbarui email"}
      </button>
    </form>
  );
}
