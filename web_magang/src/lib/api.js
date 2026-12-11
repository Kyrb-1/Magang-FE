import axios from "axios";
import { pesanErrorRamah } from "./errorMessage";
import { clearSession, getSession } from "./session";

const PUBLIC_ENDPOINTS = [
  "/login",
  "/register",
  "/perusahaan/login",
  "/perusahaan/register",
  "/admin/login",
  "/admin/verify-otp",
  "/forgot-password",
  "/reset-password",
  "/lowongan/publik",
];

const isPublicEndpoint = (url = "") => PUBLIC_ENDPOINTS.some((path) => url.startsWith(path));

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getSession()?.token;

  if (token && !isPublicEndpoint(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isPublicEndpoint(error.config?.url)) {
      clearSession();
    }

    const payload = error.response?.data;

    if (payload && typeof payload === "object" && typeof payload.message === "string") {
      payload.message = pesanErrorRamah(payload.message);
    }

    return Promise.reject(error);
  },
);

export default api;
