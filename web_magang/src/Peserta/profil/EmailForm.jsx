import { useState } from "react";
import { Loader2, Mail } from "lucide-react";
import FormAlert from "../../Auth/components/FormAlert";
import TextField from "../../Auth/components/TextField";
import { updateSessionUser } from "../../lib/session";
import { parseValidationError } from "../../lib/validationError";
import { simpanProfilPeserta } from "./api";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailForm({ currentEmail = "", onSaved }) {
  const [email, setEmail] = useState(currentEmail);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const emailBaru = email.trim();
    const errors = {};

    if (!emailBaru) {
      errors.email = "Email wajib diisi.";
    } else if (emailBaru.length > 255 || !emailPattern.test(emailBaru)) {
      errors.email = "Masukkan alamat email yang valid.";
    } else if (emailBaru.toLowerCase() === currentEmail.trim().toLowerCase()) {
      errors.email = "Email baru harus berbeda dari email saat ini.";
    }

    setFieldErrors(errors);
    setFormError("");

    if (Object.keys(errors).length > 0) return;

    setSaving(true);

    try {
      const payload = await simpanProfilPeserta({ email: emailBaru });
      const emailTersimpan =
        payload?.data?.email ?? payload?.data?.akun?.email ?? emailBaru;

      updateSessionUser({ email: emailTersimpan });
      setEmail(emailTersimpan);
      onSaved(payload?.message ?? "Email berhasil diperbarui.");
    } catch (error) {
      const parsed = parseValidationError(error);
      setFieldErrors({ email: parsed.fields.email });

      if (!parsed.fields.email) setFormError(parsed.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <FormAlert>{formError}</FormAlert>
      <TextField
        id="peserta-email-baru"
        type="email"
        label="Email akun"
        icon={Mail}
        autoComplete="email"
        maxLength={255}
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setFieldErrors({});
          setFormError("");
        }}
        error={fieldErrors.email}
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
