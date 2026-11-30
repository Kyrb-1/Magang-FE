import { useState } from "react";
import { AtSign, Mail, Phone, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";
import { describeAuthError, registerAccount } from "./api";
import AuthLayout from "./AuthLayout";
import AuthHeading from "./components/AuthHeading";
import FormAlert from "./components/FormAlert";
import PasswordField from "./components/PasswordField";
import PrimaryButton from "./components/PrimaryButton";
import SelectField from "./components/SelectField";
import TextField from "./components/TextField";
import { authPanels, roleOptions } from "./data";
import { validateRegister } from "./validation";

const initialValues = {
  name: "",
  email: "",
  username: "",
  phone: "",
  role: "",
  password: "",
  confirmPassword: "",
};

const fieldIds = {
  name: "register-name",
  email: "register-email",
  username: "register-username",
  phone: "register-phone",
  role: "register-role",
  password: "register-password",
  confirmPassword: "register-confirm-password",
};

export default function RegisterPage() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();
  const panel = authPanels.register;
  usePageTitle("Daftar akun | RuangMagang");

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const focusField = (field) => {
    document.getElementById(fieldIds[field])?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const nextErrors = validateRegister(values);
    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      focusField(firstError);
      return;
    }

    setPending(true);

    try {
      const payload = await registerAccount(values);
      const role = payload?.data?.user?.role ?? values.role;
      const target =
        role === "peserta"
          ? "/siswa"
          : role === "admin"
            ? "/admin"
            : role === "perusahaan"
              ? "/perusahaan"
              : "/";
      navigate(target, { replace: true });
    } catch (error) {
      const parsed = describeAuthError(error);
      setErrors(parsed.fields);

      const firstServerError = Object.keys(parsed.fields)[0];
      if (firstServerError) {
        focusField(firstServerError);
      } else {
        setFormError(parsed.message);
      }

      setPending(false);
    }
  };

  return (
    <AuthLayout {...panel}>
      <AuthHeading
        title="Buat akun RuangMagang"
        description="Lengkapi data berikut untuk mulai mencari tempat magang atau membuka lowongan. Gratis, tanpa biaya tersembunyi."
      />

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
        <FormAlert>{formError}</FormAlert>

        <TextField
          id={fieldIds.name}
          label="Nama lengkap"
          icon={UserRound}
          type="text"
          autoComplete="name"
          placeholder="Nama sesuai kartu identitas"
          value={values.name}
          onChange={(event) => updateField("name", event.target.value)}
          error={errors.name}
        />

        <TextField
          id={fieldIds.email}
          label="Email"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="nama@kampus.ac.id"
          value={values.email}
          onChange={(event) => updateField("email", event.target.value)}
          error={errors.email}
        />

        <TextField
          id={fieldIds.username}
          label="Username"
          icon={AtSign}
          type="text"
          autoComplete="username"
          placeholder="Pilih username Anda"
          value={values.username}
          onChange={(event) => updateField("username", event.target.value)}
          error={errors.username}
          hint="Dipakai untuk masuk ke akun Anda. Tanpa spasi."
        />

        <TextField
          id={fieldIds.phone}
          label="Nomor telepon"
          icon={Phone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="081234567890"
          value={values.phone}
          onChange={(event) => updateField("phone", event.target.value)}
          error={errors.phone}
        />

        <SelectField
          id={fieldIds.role}
          label="Daftar sebagai"
          placeholder="Pilih peran Anda"
          value={values.role}
          onChange={(value) => updateField("role", value)}
          options={roleOptions}
          error={errors.role}
        />

        <PasswordField
          id={fieldIds.password}
          label="Kata sandi"
          autoComplete="new-password"
          placeholder="Buat kata sandi"
          value={values.password}
          onChange={(event) => updateField("password", event.target.value)}
          error={errors.password}
          hint="Minimal 8 karakter dengan kombinasi huruf dan angka."
        />

        <PasswordField
          id={fieldIds.confirmPassword}
          label="Ulangi kata sandi"
          autoComplete="new-password"
          placeholder="Tulis ulang kata sandi"
          value={values.confirmPassword}
          onChange={(event) => updateField("confirmPassword", event.target.value)}
          error={errors.confirmPassword}
        />

        <p className="text-[11.5px] leading-relaxed text-moss">
          Dengan membuat akun, Anda menyetujui ketentuan layanan dan kebijakan privasi RuangMagang.
          Data Anda hanya digunakan untuk keperluan proses magang.
        </p>

        <PrimaryButton pending={pending}>Buat akun</PrimaryButton>
      </form>

      <p className="mt-6 text-center text-[12.5px] text-moss">
        Sudah punya akun?{" "}
        <Link
          to="/masuk"
          className="font-bold text-emerald-800 underline decoration-emerald-700/30 underline-offset-4 hover:decoration-emerald-700"
        >
          Masuk di sini
        </Link>
      </p>
    </AuthLayout>
  );
}
