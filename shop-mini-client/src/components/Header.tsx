import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

export default function Header() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    showToast("Bạn đã đăng xuất", "info");
  };

  return (
    <>
      <header className={scrolled ? "header header-scrolled" : "header"}>
        <div className="container header-inner">
          <Link to="/" className="logo" aria-label="ShopOfNghia Trang chủ">
            <svg
              className="logo-mark"
              width="36"
              height="36"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <rect width="64" height="64" rx="16" fill="#064E3B" />
              <path d="M22 24a10 10 0 0 1 20 0" stroke="#D1FAE5" strokeWidth="3" strokeLinecap="round" />
              <rect x="15" y="23" width="34" height="27" rx="7" fill="#059669" stroke="#FFFFFF" strokeWidth="2.4" />
              <path d="M25 42V31l14 11V31" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="logo-text">
              Shop<span>OfNghia</span>
              <small>ESSENTIALS</small>
            </span>
          </Link>

          <nav className="nav" aria-label="Điều hướng chính">
            <NavLink to="/" end>
              Trang chủ
            </NavLink>
            <NavLink to="/about">Giới thiệu</NavLink>
            {user && <NavLink to="/my-orders">Đơn hàng</NavLink>}
            {user?.role === "admin" && <NavLink to="/admin/products">Quản trị</NavLink>}
          </nav>

          <div className="header-actions">
            <div className="desktop-auth">
              {user ? (
                <div className="user-pill">
                  <span className="hello">Chào, {user.fullName}</span>
                  <button type="button" className="logout-btn" onClick={handleLogout}>
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <Link to="/login" className="login-link">
                  Đăng nhập
                </Link>
              )}
            </div>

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
              <span className="cart-label">Giỏ hàng</span>
              <span className="cart-badge">{count}</span>
            </Link>

            <button
              type="button"
              className="menu-toggle"
              aria-label="Mở menu điều hướng"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <aside className="mobile-drawer" onClick={(e) => e.stopPropagation()} aria-label="Menu di động">
            <div className="drawer-head">
              <strong>ShopOfNghia</strong>
              <button type="button" className="drawer-close" aria-label="Đóng menu" onClick={() => setDrawerOpen(false)}>
                ✕
              </button>
            </div>
            <nav className="drawer-nav" onClick={() => setDrawerOpen(false)}>
              <NavLink to="/" end>
                Trang chủ
              </NavLink>
              <NavLink to="/about">Giới thiệu</NavLink>
              <NavLink to="/cart">Giỏ hàng ({count})</NavLink>
              {user && <NavLink to="/my-orders">Đơn hàng của tôi</NavLink>}
              {user?.role === "admin" && <NavLink to="/admin/products">Quản trị sản phẩm</NavLink>}
            </nav>
            <div className="drawer-footer">
              {user ? (
                <>
                  <p className="drawer-user">Đang đăng nhập: <strong>{user.fullName}</strong></p>
                  <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                    Đăng xuất
                  </button>
                </>
              ) : (
                <div className="drawer-auth-btns">
                  <Link to="/login" className="btn">
                    Đăng nhập
                  </Link>
                  <Link to="/register" className="btn btn-secondary">
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
