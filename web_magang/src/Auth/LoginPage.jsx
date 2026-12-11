import { useState } from "react";
import { AtSign, KeyRound } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ToastNotice from "../components/ui/ToastNotice";
import usePageTitle from "../hooks/usePageTitle";
import {
  describeAuthError,
  isAuthRejected,
  isNotCompanyAccount,
  loginAccount,
  loginPerusahaanAccount,
  mintaOtpAdmin,
  storeAuthPayload,
  verifikasiOtpAdmin,
} from "./api";
import AuthLayout from "./AuthLayout";
import AuthHeading from "./components/AuthHeading";
import FormAlert from "./components/FormAlert";
import PasswordField from "./components/PasswordField";
import PrimaryButton from "./components/PrimaryButton";
import TextField from "./components/TextField";
import { authPanels } from "./data";
import { isEmailValid, validateLogin, validateOtp } from "./validation";

const initialValues = { identity: "", password: "" };

const fieldIds = {
  identity: "login-identity",
  password: "login-password",
  otpCode: "login-otp",
};

const steps = {
  credentials: "credentials",
  otp: "otp",
};

function targetForRole(role) {
  if (role === "admin") return "/admin";
  if (role === "peserta") return "/siswa";
  if (role === "perusahaan") return "/perusahaan";

  return "/";
}

export default function LoginPage() {
  const [values, setValues] = useState(initialValues);
  const [step, setStep] = useState(steps.credentials);
  const [adminEmail, setAdminEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.notice ?? "");
  const [noticeType, setNoticeType] = useState(location.state?.notice ? "success" : "info");
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();
  const panel = authPanels.login;
  usePageTitle("Masuk | RuangMagang");

  const otpStep = step === steps.otp;

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const updateOtp = (value) => {
    setOtpCode(value.replace(/\D/g, "").slice(0, 6));
    setErrors((current) => (current.otpCode ? { ...current, otpCode: undefined } : current));
  };

  const focusField = (field) => {
    document.getElementById(fieldIds[field])?.focus();
  };

  const showError = (error) => {
    const parsed = describeAuthError(error);
    setErrors(parsed.fields);

    const firstServerError = Object.keys(parsed.fields)[0];
    if (firstServerError) {
      focusField(firstServerError);
    } else {
      setFormError(parsed.message);
    }
  };

  const masukModeOtp = (email, payload) => {
    setAdminEmail(email);
    setNotice(payload?.message ?? `Kode OTP telah dikirim ke ${email}.`);
    setNoticeType("info");
    setOtpCode("");
    setErrors({});
    setFormError("");
    setStep(steps.otp);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = validateLogin(values);
    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      focusField(firstError);
      return;
    }

    setPending(true);

    try {
      const identity = values.identity.trim();
      const password = values.password;

      if (isEmailValid(identity)) {
        try {
          const payload = await mintaOtpAdmin({ email: identity, password });
          masukModeOtp(identity, payload);
          return;
        } catch (error) {
          if (!isAuthRejected(error)) throw error;
        }
      }

      let payload;

      try {
        payload = await loginPerusahaanAccount({ identity, password });
      } catch (error) {
        if (error?.response?.status !== 401 && !isNotCompanyAccount(error)) {
          throw error;
        }

        payload = await loginAccount({ identity, password });
      }

      const user = payload?.data?.user;

      if (user?.role === "admin") {
        if (!user.email) {
          setFormError("Email admin tidak ditemukan pada respons login.");
          return;
        }

        const otpPayload = await mintaOtpAdmin({ email: user.email, password });
        masukModeOtp(user.email, otpPayload);
        return;
      }

      storeAuthPayload(payload);
      navigate(targetForRole(user?.role), { replace: true });
    } catch (error) {
      showError(error);
    } finally {
      setPending(false);
    }
  };

  const handleOtpSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = validateOtp(otpCode);
    setErrors(nextErrors);

    if (nextErrors.otpCode) {
      focusField("otpCode");
      return;
    }

    setPending(true);

    try {
      await verifikasiOtpAdmin({ email: adminEmail, otpCode });
      navigate("/admin", { replace: true });
    } catch (error) {
      showError(error);
      setPending(false);
    }
  };

  const handleResend = async () => {
    setFormError("");
    setPending(true); 

    try {
      const payload = await mintaOtpAdmin({ email: adminEmail, password: values.password });
      setNotice(payload?.message ?? `Kode OTP baru telah dikirim ke ${adminEmail}.`);
      setOtpCode("");
    } catch (error) {
      showError(error);
    } finally {
      setPending(false);
    }
  };

  const backToCredentials = () => {
    setStep(steps.credentials);
    setOtpCode("");
    setErrors({});
    setFormError("");
    setNotice("");
  };

  return (
    <AuthLayout {...panel}>
      <ToastNotice
        message={notice}
        onClose={() => setNotice("")}
        type={noticeType}
      />

      {otpStep ? (
        <>
          <AuthHeading
            title="Verifikasi kode OTP"
            description={`Masukkan 6 digit kode yang dikirim ke ${adminEmail}. Kode berlaku selama 5 menit.`}
          />

          <form onSubmit={handleOtpSubmit} noValidate className="mt-7 space-y-4">
            <FormAlert>{formError}</FormAlert>

            <TextField
              id={fieldIds.otpCode}
              label="Kode OTP"
              icon={KeyRound}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              placeholder="Contoh: 123456"
              value={otpCode}
              onChange={(event) => updateOtp(event.target.value)}
              error={errors.otpCode}
              hint="Buka email admin Anda dan salin kode 6 digit yang dikirim."
            />

            <PrimaryButton pending={pending}>Verifikasi &amp; masuk</PrimaryButton>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <button
              type="button"
              onClick={handleResend}
              disabled={pending}
              className="font-bold text-emerald-800 underline decoration-emerald-700/30 underline-offset-4 transition hover:decoration-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Kirim ulang kode
            </button>

            <button
              type="button"
              onClick={backToCredentials}
              disabled={pending}
              className="font-bold text-moss transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              Ganti email
            </button>
          </div>
        </>
      ) : (
        <>
          <AuthHeading
            title="Masuk ke akun Anda"
          />

          <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
            <FormAlert>{formError}</FormAlert>

            <TextField
              id={fieldIds.identity}
              label="Email atau username"
              icon={AtSign}
              type="text"
              autoComplete="username"
              placeholder="Masukkan email atau username"
              value={values.identity}
              onChange={(event) => updateField("identity", event.target.value)}
              error={errors.identity}
            />

            <PasswordField
              id={fieldIds.password}
              label="Kata sandi"
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              value={values.password}
              onChange={(event) => updateField("password", event.target.value)}
              error={errors.password}
            />

            <div className="flex justify-end">
              <Link
                to="/lupa-sandi"
                className="text-[12px] font-bold text-emerald-800 underline decoration-emerald-700/30 underline-offset-4 transition hover:decoration-emerald-700"
              >
                Lupa kata sandi?
              </Link>
            </div>

            <PrimaryButton pending={pending}>Masuk</PrimaryButton>
          </form>

          <p className="mt-6 text-center text-[12.5px] text-moss">
            Belum punya akun?{" "}
            <Link
              to="/daftar"
              className="font-bold text-emerald-800 underline decoration-emerald-700/30 underline-offset-4 hover:decoration-emerald-700"
            >
              Daftar
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
