import { Navigate, Outlet } from "react-router-dom";
import useSession from "../hooks/useSession";
import PerusahaanLayout from "./PerusahaanLayout";

export default function PerusahaanRoute({ role = "perusahaan" }) {
  const session = useSession();

  if (!session) {
    return <Navigate to="/masuk" replace />;
  }

  if (session.user?.role !== role) {
    const target =
      session.user?.role === "admin"
        ? "/admin"
        : session.user?.role === "peserta"
          ? "/siswa"
          : "/";

    return <Navigate to={target} replace />;
  }

  return (
    <PerusahaanLayout>
      <Outlet />
    </PerusahaanLayout>
  );
}
