import { Link } from "react-router";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-col footer-about">
          <div className="footer-brand">
            <strong>ShopOfNghia</strong>
            <span>ESSENTIALS</span>
          </div>
          <p>
            Cửa hàng trực tuyến chọn lọc những sản phẩm thiết yếu tối giản, bền bỉ và phù hợp cho nhịp sống hiện đại.
          </p>
        </div>

        <div className="footer-col">
          <h4>Danh mục</h4>
          <ul>
            <li><Link to="/?category=Thời trang">Thời trang</Link></li>
            <li><Link to="/?category=Điện tử">Điện tử</Link></li>
            <li><Link to="/?category=Gia dụng">Gia dụng</Link></li>
            <li><Link to="/?category=Phụ kiện">Phụ kiện</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Hỗ trợ</h4>
          <ul>
            <li><Link to="/cart">Giỏ hàng</Link></li>
            <li><Link to="/my-orders">Tra cứu đơn hàng</Link></li>
            <li><Link to="/about">Về ShopOfNghia</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Liên hệ</h4>
          <ul>
            <li>Hotline: 1900 0000</li>
            <li>Email: hotro@shopofnghia.vn</li>
            <li>TP. Hồ Chí Minh, Việt Nam</li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {year} ShopOfNghia. Bảo lưu mọi quyền.</p>
        <p>Thiết kế &amp; phát triển bởi Nghĩa · Công nghệ lập trình hiện đại</p>
      </div>
    </footer>
  );
}
