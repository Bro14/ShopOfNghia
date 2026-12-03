import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="container">
      <div className="status-card">
        <h2>404 – Không tìm thấy trang</h2>
        <p>Trang bạn truy cập không tồn tại hoặc đã được di chuyển.</p>
        <Link to="/" className="btn">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
