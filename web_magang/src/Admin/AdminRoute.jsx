import { Navigate, Outlet } from "react-router-dom";
import useSession from "../hooks/useSession";
import AdminLayout from "./AdminLayout";

export default function AdminRoute({ role = "admin" }) {
  const session = useSession();

  if (!session) {
    return <Navigate to="/masuk" replace />;
  }

  if (session.user?.role !== role) {
    return <Navigate to="/" replace />;
  }

  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}
