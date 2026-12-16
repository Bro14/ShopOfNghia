import { Link } from "react-router";

export default function AboutPage() {
  return (
    <div className="container">
      <div className="about-card">
        <span className="product-category">Về thương hiệu</span>
        <h1>ShopOfNghia — Everyday Essentials, Elevated.</h1>
        <p>
          ShopOfNghia là nền tảng thương mại điện tử tối giản thuộc môn Công nghệ lập trình hiện đại,
          được xây dựng với React 19, TypeScript, Express 5 và PostgreSQL (Supabase).
        </p>
        <div className="about-grid">
          <div>
            <h3>Chọn lọc kỹ lưỡng</h3>
            <p>Tập trung vào những sản phẩm thiết yếu trong đời sống: thời trang, phụ kiện, gia dụng và điện tử.</p>
          </div>
          <div>
            <h3>Minh bạch &amp; an toàn</h3>
            <p>Kiểm tra tồn kho theo thời gian thực, xác thực JWT và xử lý đơn hàng an toàn qua transaction.</p>
          </div>
        </div>
        <Link to="/" className="btn">
          Khám phá sản phẩm
        </Link>
      </div>
    </div>
  );
}
