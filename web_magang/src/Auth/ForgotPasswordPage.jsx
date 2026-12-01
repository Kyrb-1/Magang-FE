import { useState } from "react";
import { CheckCircle2, KeyRound, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import ToastNotice from "../components/ui/ToastNotice";
import usePageTitle from "../hooks/usePageTitle";
import { describeAuthError, mintaResetPassword, resetPassword } from "./api";
import AuthLayout from "./AuthLayout";
import AuthHeading from "./components/AuthHeading";
import FormAlert from "./components/FormAlert";
import PasswordField from "./components/PasswordField";
import PrimaryButton from "./components/PrimaryButton";
import TextField from "./components/TextField";
import { authPanels } from "./data";
import { validateForgotPassword, validateResetPassword } from "./validation";

const steps = {
  email: "email",
  reset: "reset",
  success: "success",
};

const fieldIds = {
  email: "lupa-sandi-email",
  otpCode: "lupa-sandi-otp",
  password: "lupa-sandi-password",
  confirmPassword: "lupa-sandi-confirm",
};

const emptyResetValues = { otpCode: "", password: "", confirmPassword: "" };

const linkClass =
  "font-bold text-emerald-800 underline decoration-emerald-700/30 underline-offset-4 transition hover:decoration-emerald-700";

const actionClass =
  "font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-60";

export default function ForgotPasswordPage() {
  usePageTitle("Lupa kata sandi | RuangMagang");

  const [step, setStep] = useState(steps.email);
  const [email, setEmail] = useState("");
  const [values, setValues] = useState(emptyResetValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  const updateValue = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const updateOtp = (value) => {
    updateValue("otpCode", value.replace(/\D/g, "").slice(0, 6));
  };

  const focusField = (field) => {
    document.getElementById(fieldIds[field])?.focus();
  };

  const showError = (error) => {
    const status = error?.response?.status;

    if (status === 404 || status === 405) {
      setFormError("Fitur lupa kata sandi belum tersedia di server.");
      return;
    }

    const parsed = describeAuthError(error);
    const allowed =
      step === steps.email
        ? ["email"]
        : ["otpCode", "password", "confirmPassword"];
    const mapped = Object.fromEntries(
      Object.entries(parsed.fields).filter(([field]) => allowed.includes(field)),
    );

    setErrors(mapped);

    const firstField = Object.keys(mapped)[0];

    if (firstField) {
      focusField(firstField);
    } else {
      setFormError(parsed.message);
    }
  };

  const handleRequest = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = validateForgotPassword({ email });
    setErrors(nextErrors);

    if (nextErrors.email) {
      focusField("email");
      return;
    }

    const emailBersih = email.trim();
    setPending(true);

    try {
      const payload = await mintaResetPassword({ email: emailBersih });

      setEmail(emailBersih);
      setValues(emptyResetValues);
      setNotice(
        payload?.message ?? `Kode verifikasi telah dikirim ke ${emailBersih}.`,
      );
      setStep(steps.reset);
    } catch (error) {
      showError(error);
    } finally {
      setPending(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = validateResetPassword(values);
    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0];

    if (firstError) {
      focusField(firstError);
      return;
    }

    setPending(true);

    try {
      await resetPassword({
        email,
        otpCode: values.otpCode,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });

      setStep(steps.success);
    } catch (error) {
      showError(error);
    } finally {
      setPending(false);
    }
  };

  const handleResend = async () => {
    setFormError("");
    setPending(true);

    try {
      const payload = await mintaResetPassword({ email });

      setNotice(payload?.message ?? `Kode verifikasi baru telah dikirim ke ${email}.`);
      setValues((current) => ({ ...current, otpCode: "" }));
    } catch (error) {
      showError(error);
    } finally {
      setPending(false);
    }
  };

  const backToEmail = () => {
    setStep(steps.email);
    setValues(emptyResetValues);
    setErrors({});
    setFormError("");
    setNotice("");
  };

  return (
    <AuthLayout {...authPanels.lupaSandi}>
      {step === steps.email && (
        <>
          <AuthHeading
            title="Lupa kata sandi?"
            description="Masukkan email yang terdaftar pada akun Anda. Kami akan mengirim kode verifikasi 6 digit."
          />

          <form onSubmit={handleRequest} noValidate className="mt-7 space-y-4">
            <FormAlert>{formError}</FormAlert>

            <TextField
              id={fieldIds.email}
              label="Email terdaftar"
              icon={Mail}
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="nama@email.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((current) =>
                  current.email ? { ...current, email: undefined } : current,
                );
              }}
              error={errors.email}
              hint="Gunakan email yang dipakai saat mendaftar atau yang tertera di profil."
            />

            <PrimaryButton pending={pending}>Kirim kode verifikasi</PrimaryButton>
          </form>

          <p className="mt-6 text-center text-[12.5px] text-moss">
            Ingat kata sandi Anda?{" "}
            <Link to="/masuk" className={linkClass}>
              Kembali masuk
            </Link>
          </p>
        </>
      )}

      {step === steps.reset && (
        <>
          <AuthHeading
            title="Buat kata sandi baru"
            description={`Masukkan kode yang dikirim ke ${email}, lalu tentukan kata sandi baru Anda.`}
          />

          <form onSubmit={handleReset} noValidate className="mt-7 space-y-4">
            <ToastNotice message={notice} onClose={() => setNotice("")} />
            <FormAlert>{formError}</FormAlert>

            <TextField
              id={fieldIds.otpCode}
              label="Kode verifikasi"
              icon={KeyRound}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              placeholder="Contoh: 123456"
              value={values.otpCode}
              onChange={(event) => updateOtp(event.target.value)}
              error={errors.otpCode}
              hint="Buka email Anda dan salin kode 6 digit yang dikirim."
            />

            <PasswordField
              id={fieldIds.password}
              label="Kata sandi baru"
              autoComplete="new-password"
              placeholder="Minimal 8 karakter, kombinasi huruf dan angka"
              value={values.password}
              onChange={(event) => updateValue("password", event.target.value)}
              error={errors.password}
            />

            <PasswordField
              id={fieldIds.confirmPassword}
              label="Ulangi kata sandi baru"
              autoComplete="new-password"
              placeholder="Tulis ulang kata sandi baru"
              value={values.confirmPassword}
              onChange={(event) => updateValue("confirmPassword", event.target.value)}
              error={errors.confirmPassword}
            />

            <PrimaryButton pending={pending}>Simpan kata sandi</PrimaryButton>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <button
              type="button"
              onClick={handleResend}
              disabled={pending}
              className={`${actionClass} underline decoration-moss/30 underline-offset-4 hover:decoration-moss`}
            >
              Kirim ulang kode
            </button>

            <button
              type="button"
              onClick={backToEmail}
              disabled={pending}
              className={actionClass}
            >
              Ganti email
            </button>
          </div>
        </>
      )}

      {step === steps.success && (
        <>
          <span className="grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-700/15">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </span>

          <div className="mt-5">
            <AuthHeading
              title="Kata sandi berhasil diubah"
              description="Silakan masuk kembali menggunakan kata sandi baru Anda."
            />
          </div>

          <Link
            to="/masuk"
            className="mt-7 flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-leaf text-[14px] font-extrabold text-white shadow-[0_18px_34px_-20px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_38px_-20px_rgba(5,120,70,0.9)]"
          >
            Masuk ke akun
          </Link>
        </>
      )}
    </AuthLayout>
  );
}
