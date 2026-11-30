import { Navigate, Outlet } from "react-router-dom";
import useSession from "../hooks/useSession";
import PesertaLayout from "./PesertaLayout";

export default function PesertaRoute({ role = "peserta" }) {
  const session = useSession();

  if (!session) {
    return <Navigate to="/masuk" replace />;
  }

  if (session.user?.role !== role) {
    const target = session.user?.role === "admin" ? "/admin" : "/";

    return <Navigate to={target} replace />;
  }

  return (
    <PesertaLayout>
      <Outlet />
    </PesertaLayout>
  );
}
