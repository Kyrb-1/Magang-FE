import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import AdminRoute from "./Admin/AdminRoute";
import DashboardPage from "./Admin/DashboardPage";
import AdminLowonganPage from "./Admin/lowongan/LowonganPage";
import AdminPendaftaranPage from "./Admin/pendaftaran/PendaftaranPage";
import AdminProfilPage from "./Admin/profil/ProfilPage";
import SiswaPage from "./Admin/siswa/SiswaPage";
import LoginPage from "./Auth/LoginPage";
import ForgotPasswordPage from "./Auth/ForgotPasswordPage";
import RegisterPage from "./Auth/RegisterPage";
import LandingPage from "./Landing/Landing_page";
import PesertaRoute from "./Peserta/PesertaRoute";
import PesertaDashboardPage from "./Peserta/DashboardPage";
import DokumenPage from "./Peserta/dokumen/DokumenPage";
import LamaranFormPage from "./Peserta/lamaran/LamaranFormPage";
import RiwayatLamaranPage from "./Peserta/lamaran/RiwayatPage";
import NotifikasiPage from "./Peserta/notifikasi/NotifikasiPage";
import TimelineLamaranPage from "./Peserta/lamaran/TimelinePage";
import PesertaLowonganPage from "./Peserta/lowongan/LowonganPage";
import PesertaLowonganDetailPage from "./Peserta/lowongan/LowonganDetailPage";
import ProfilPesertaPage from "./Peserta/profil/ProfilPage";
import PerusahaanRoute from "./Perusahaan/PerusahaanRoute";
import PerusahaanDashboardPage from "./Perusahaan/DashboardPage";
import PerusahaanLowonganPage from "./Perusahaan/lowongan/LowonganPage";
import PendaftaranPage from "./Perusahaan/pendaftaran/PendaftaranPage";
import ProfilPerusahaanPage from "./Perusahaan/profil/ProfilPage";
import KonfirmasiDetailPage from "./Perusahaan/konfirmasi/KonfirmasiDetailPage";
import KonfirmasiPage from "./Perusahaan/konfirmasi/KonfirmasiPage";
import VerifikasiDetailPage from "./Perusahaan/verifikasi/VerifikasiDetailPage";
import VerifikasiPage from "./Perusahaan/verifikasi/VerifikasiPage";
import ScrollToTop from "./components/ScrollToTop";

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
        <Route path="/" element={<LandingPage />} />
        <Route path="/masuk" element={<LoginPage />} />
        <Route path="/lupa-sandi" element={<ForgotPasswordPage />} />
        <Route path="/daftar" element={<RegisterPage />} />
        <Route path="/siswa" element={<PesertaRoute />}>
          <Route index element={<PesertaDashboardPage />} />
          <Route path="lowongan" element={<PesertaLowonganPage />} />
          <Route path="lowongan/:id" element={<PesertaLowonganDetailPage />} />
          <Route path="lowongan/:id/lamaran" element={<LamaranFormPage />} />
          <Route path="lamaran" element={<RiwayatLamaranPage />} />
          <Route path="lamaran/:id/timeline" element={<TimelineLamaranPage />} />
          <Route path="notifikasi" element={<NotifikasiPage />} />
          <Route path="dokumen" element={<DokumenPage />} />
          <Route path="profil" element={<ProfilPesertaPage />} />
          <Route path="*" element={<Navigate to="/siswa" replace />} />
        </Route>
        <Route path="/perusahaan" element={<PerusahaanRoute />}>
          <Route index element={<PerusahaanDashboardPage />} />
          <Route path="lowongan" element={<PerusahaanLowonganPage />} />
          <Route path="pendaftaran" element={<PendaftaranPage />} />
          <Route path="verifikasi" element={<VerifikasiPage />} />
          <Route path="verifikasi/:id" element={<VerifikasiDetailPage />} />
          <Route path="konfirmasi" element={<KonfirmasiPage />} />
          <Route path="konfirmasi/:id" element={<KonfirmasiDetailPage />} />
          <Route path="profil" element={<ProfilPerusahaanPage />} />
          <Route path="*" element={<Navigate to="/perusahaan" replace />} />
        </Route>
        <Route path="/admin" element={<AdminRoute />}>
          <Route index element={<DashboardPage />} />
          <Route path="siswa" element={<SiswaPage />} />
          <Route path="lowongan" element={<AdminLowonganPage />} />
          <Route path="pendaftaran" element={<AdminPendaftaranPage />} />
          <Route path="profil" element={<AdminProfilPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
        <Route path="*" element={<UnknownRoute />} />
      </Routes>
    </BrowserRouter>
  );
}
