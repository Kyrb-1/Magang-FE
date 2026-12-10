import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import AdminRoute from "./Admin/AdminRoute";
import PesertaRoute from "./Peserta/PesertaRoute";
import PerusahaanRoute from "./Perusahaan/PerusahaanRoute";
import ScrollToTop from "./components/ScrollToTop";

const DashboardPage = lazy(() => import("./Admin/DashboardPage"));
const AdminLowonganPage = lazy(() => import("./Admin/lowongan/LowonganPage"));
const AdminPendaftaranPage = lazy(() => import("./Admin/pendaftaran/PendaftaranPage"));
const AdminPerusahaanPage = lazy(() => import("./Admin/perusahaan/PerusahaanPage"));
const AdminProfilPage = lazy(() => import("./Admin/profil/ProfilPage"));
const SiswaPage = lazy(() => import("./Admin/siswa/SiswaPage"));
const LoginPage = lazy(() => import("./Auth/LoginPage"));
const ForgotPasswordPage = lazy(() => import("./Auth/ForgotPasswordPage"));
const RegisterPage = lazy(() => import("./Auth/RegisterPage"));
const LandingPage = lazy(() => import("./Landing/Landing_page"));
const PesertaDashboardPage = lazy(() => import("./Peserta/DashboardPage"));
const DokumenPage = lazy(() => import("./Peserta/dokumen/DokumenPage"));
const LamaranFormPage = lazy(() => import("./Peserta/lamaran/LamaranFormPage"));
const RiwayatLamaranPage = lazy(() => import("./Peserta/lamaran/RiwayatPage"));
const NotifikasiPage = lazy(() => import("./Peserta/notifikasi/NotifikasiPage"));
const TimelineLamaranPage = lazy(() => import("./Peserta/lamaran/TimelinePage"));
const PesertaLowonganPage = lazy(() => import("./Peserta/lowongan/LowonganPage"));
const PesertaLowonganDetailPage = lazy(() => import("./Peserta/lowongan/LowonganDetailPage"));
const ProfilPesertaPage = lazy(() => import("./Peserta/profil/ProfilPage"));
const PerusahaanDashboardPage = lazy(() => import("./Perusahaan/DashboardPage"));
const PerusahaanLowonganPage = lazy(() => import("./Perusahaan/lowongan/LowonganPage"));
const PendaftaranPage = lazy(() => import("./Perusahaan/pendaftaran/PendaftaranPage"));
const ProfilPerusahaanPage = lazy(() => import("./Perusahaan/profil/ProfilPage"));
const KonfirmasiDetailPage = lazy(() => import("./Perusahaan/konfirmasi/KonfirmasiDetailPage"));
const KonfirmasiPage = lazy(() => import("./Perusahaan/konfirmasi/KonfirmasiPage"));
const VerifikasiDetailPage = lazy(() => import("./Perusahaan/verifikasi/VerifikasiDetailPage"));
const VerifikasiPage = lazy(() => import("./Perusahaan/verifikasi/VerifikasiPage"));

function SuspendedPage({ Page }) {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-64 items-center justify-center"
          role="status"
          aria-label="Memuat halaman"
        >
          <span
            aria-hidden="true"
            className="size-8 animate-spin rounded-full border-2 border-forest/20 border-t-forest"
          />
        </div>
      }
    >
      <Page />
    </Suspense>
  );
}

function areaFromPath(pathname) {
  if (pathname.startsWith("/admin")) return "/admin";
  if (pathname.startsWith("/siswa")) return "/siswa";
  if (pathname.startsWith("/perusahaan")) return "/perusahaan";

  return "/";
}

function UnknownRoute() {
  const { pathname } = useLocation();

  return <Navigate to={areaFromPath(pathname)} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<SuspendedPage Page={LandingPage} />} />
        <Route path="/masuk" element={<SuspendedPage Page={LoginPage} />} />
        <Route path="/lupa-sandi" element={<SuspendedPage Page={ForgotPasswordPage} />} />
        <Route path="/daftar" element={<SuspendedPage Page={RegisterPage} />} />
        <Route path="/siswa" element={<PesertaRoute />}>
          <Route index element={<SuspendedPage Page={PesertaDashboardPage} />} />
          <Route path="lowongan" element={<SuspendedPage Page={PesertaLowonganPage} />} />
          <Route path="lowongan/:id" element={<SuspendedPage Page={PesertaLowonganDetailPage} />} />
          <Route path="lowongan/:id/lamaran" element={<SuspendedPage Page={LamaranFormPage} />} />
          <Route path="lamaran" element={<SuspendedPage Page={RiwayatLamaranPage} />} />
          <Route path="lamaran/:id/timeline" element={<SuspendedPage Page={TimelineLamaranPage} />} />
          <Route path="notifikasi" element={<SuspendedPage Page={NotifikasiPage} />} />
          <Route path="dokumen" element={<SuspendedPage Page={DokumenPage} />} />
          <Route path="profil" element={<SuspendedPage Page={ProfilPesertaPage} />} />
          <Route path="*" element={<Navigate to="/siswa" replace />} />
        </Route>
        <Route path="/perusahaan" element={<PerusahaanRoute />}>
          <Route index element={<SuspendedPage Page={PerusahaanDashboardPage} />} />
          <Route path="lowongan" element={<SuspendedPage Page={PerusahaanLowonganPage} />} />
          <Route path="pendaftaran" element={<SuspendedPage Page={PendaftaranPage} />} />
          <Route path="verifikasi" element={<SuspendedPage Page={VerifikasiPage} />} />
          <Route path="verifikasi/:id" element={<SuspendedPage Page={VerifikasiDetailPage} />} />
          <Route path="konfirmasi" element={<SuspendedPage Page={KonfirmasiPage} />} />
          <Route path="konfirmasi/:id" element={<SuspendedPage Page={KonfirmasiDetailPage} />} />
          <Route path="profil" element={<SuspendedPage Page={ProfilPerusahaanPage} />} />
          <Route path="*" element={<Navigate to="/perusahaan" replace />} />
        </Route>
        <Route path="/admin" element={<AdminRoute />}>
          <Route index element={<SuspendedPage Page={DashboardPage} />} />
          <Route path="siswa" element={<SuspendedPage Page={SiswaPage} />} />
          <Route path="perusahaan" element={<SuspendedPage Page={AdminPerusahaanPage} />} />
          <Route path="lowongan" element={<SuspendedPage Page={AdminLowonganPage} />} />
          <Route path="pendaftaran" element={<SuspendedPage Page={AdminPendaftaranPage} />} />
          <Route path="profil" element={<SuspendedPage Page={AdminProfilPage} />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
        <Route path="*" element={<UnknownRoute />} />
      </Routes>
    </BrowserRouter>
  );
}
