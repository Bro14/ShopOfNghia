import { Link, NavLink } from "react-router";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";

export default function Header() {
  const { count } = useCart();
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          Shop<span>OfNghia</span>
        </Link>
        <nav className="nav" aria-label="Điều hướng chính">
          <NavLink to="/" end>
            Trang chủ
          </NavLink>
          <NavLink to="/about">Giới thiệu</NavLink>
          {user && <NavLink to="/my-orders">Đơn của tôi</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin/products">Quản trị</NavLink>}
        </nav>
        <div className="header-actions">
          {user ? (
            <div className="user-pill">
              <span className="hello">Chào, {user.fullName}</span>
              <button type="button" className="logout-btn" onClick={logout}>
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link to="/login" className="login-link">
              Đăng nhập
            </Link>
          )}
          <Link
            id="header-cart-btn"
            to="/cart"
            className="cart-link"
            aria-label={`Giỏ hàng có ${count} sản phẩm`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span>Giỏ hàng</span>
            <span className="cart-badge">{count}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
