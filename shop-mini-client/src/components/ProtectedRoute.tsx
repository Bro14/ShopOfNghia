import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

type Props = {
  children: ReactNode;
  role?: "admin"; // không truyền: chỉ cần đăng nhập
};

export default function ProtectedRoute({ children, role }: Props) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container">
        <div className="status-card">
          <p>Đang kiểm tra đăng nhập...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role && user.role !== role) {
    return (
      <div className="container">
        <div className="status-card error">
          <h2>Không có quyền truy cập</h2>
          <p>Bạn không có quyền truy cập trang này.</p>
        </div>
      </div>
    );
  }

  return children;
}
