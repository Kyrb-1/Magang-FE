import api from "../lib/api";
import { clearSession, saveSession } from "../lib/session";
import { normalizePhone } from "./validation";

const ADMIN_LOGIN_ENDPOINT = "/admin/login";
const ADMIN_VERIFY_ENDPOINT = "/admin/verify-otp";
const FORGOT_PASSWORD_ENDPOINT = "/forgot-password";
const RESET_PASSWORD_ENDPOINT = "/reset-password";

const SERVER_FIELD_MAP = {
  name: "name",
  email: "email",
  username: "username",
  no_telepon: "phone",
  nama: "companyName",
  bidang: "industry",
  alamat: "address",
  role: "role",
  password: "password",
  password_confirmation: "confirmPassword",
  otp: "otpCode",
  otp_code: "otpCode",
};

const CONNECTION_ERROR = "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.";
const DEFAULT_ERROR = "Terjadi kesalahan. Silakan coba lagi.";
const MISSING_TOKEN_ERROR = "Server tidak mengirim token login. Periksa respons API.";

class AuthPayloadError extends Error {
  constructor(message) {
    super(message);
    this.name = "AuthPayloadError";
  }
}

function resolveUser(payload) {
  const data = payload?.data ?? {};
  return data.user ?? (data.name ? { name: data.name } : null);
}

function storeAuth(payload) {
  const token = payload?.data?.token;

  if (!token) {
    throw new AuthPayloadError(payload?.message ?? MISSING_TOKEN_ERROR);
  }

  saveSession({ token, user: resolveUser(payload) });
}

export async function registerAccount(values) {
  const credentials = {
    email: values.email.trim(),
    username: values.username.trim(),
    no_telepon: normalizePhone(values.phone),
    password: values.password,
    password_confirmation: values.confirmPassword,
  };
  const isCompany = values.role === "perusahaan";
  const endpoint = isCompany ? "/perusahaan/register" : "/register";
  const { data } = await api.post(endpoint, {
    ...credentials,
    ...(isCompany
      ? {
          nama: values.companyName.trim(),
          bidang: values.industry.trim(),
          alamat: values.address.trim(),
        }
      : { name: values.name.trim(), role: values.role }),
  });

  if (values.role !== "perusahaan" || data?.data?.token) {
    storeAuth(data);
  }

  return data;
}

export async function loginAccount(values) {
  const { data } = await api.post("/login", {
    username: values.identity.trim(),
    password: values.password,
  });

  return data;
}

export async function loginPerusahaanAccount(values) {
  const { data } = await api.post("/perusahaan/login", {
    username: values.identity.trim(),
    password: values.password,
  });

  return data;
}

export function storeAuthPayload(payload) {
  storeAuth(payload);
}

export async function mintaOtpAdmin({ email, password }) {
  const { data } = await api.post(ADMIN_LOGIN_ENDPOINT, {
    email: email.trim(),
    password,
  });

  return data;
}

export async function verifikasiOtpAdmin({ email, otpCode }) {
  const { data } = await api.post(ADMIN_VERIFY_ENDPOINT, {
    email: email.trim(),
    otp_code: otpCode.trim(),
  });

  storeAuth(data);
  return data;
}

export function isAuthRejected(error) {
  const status = error?.response?.status;

  return status === 401 || status === 403 || status === 404;
}

export function isNotCompanyAccount(error) {
  return (
    error?.response?.status === 403 &&
    (error?.response?.data?.code === "NOT_COMPANY_ACCOUNT" ||
      error?.response?.data?.message === "Akun ini bukan akun perusahaan.")
  );
}

export async function mintaResetPassword({ email }) {
  const { data } = await api.post(FORGOT_PASSWORD_ENDPOINT, {
    email: email.trim(),
  });

  return data;
}

export async function resetPassword({ email, otpCode, password, confirmPassword }) {
  const { data } = await api.post(RESET_PASSWORD_ENDPOINT, {
    email: email.trim(),
    otp: otpCode.trim(),
    password,
    password_confirmation: confirmPassword,
  });

  return data;
}

export async function logoutAccount() {
  try {
    await api.post("/logout");
  } finally {
    clearSession();
  }
}

export function describeAuthError(error) {
  if (error instanceof AuthPayloadError) {
    return { message: error.message, fields: {} };
  }

  if (!error?.response) {
    return { message: CONNECTION_ERROR, fields: {} };
  }

  const payload = error.response.data ?? {};
  const fields = {};
  const serverErrors = payload.errors ?? payload.data;

  if (serverErrors && typeof serverErrors === "object") {
    Object.entries(serverErrors).forEach(([key, value]) => {
      const field = SERVER_FIELD_MAP[key];
      if (!field) return;
      fields[field] = Array.isArray(value) ? value[0] : String(value);
    });
  }

  return {
    message: payload.message ?? DEFAULT_ERROR,
    fields,
  };
}
