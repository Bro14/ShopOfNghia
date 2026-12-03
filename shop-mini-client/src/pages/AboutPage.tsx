import { Link } from "react-router";

export default function AboutPage() {
  return (
    <div className="container">
      <div className="status-card">
        <h2>Giới thiệu ShopOfNghia</h2>
        <p>
          Ứng dụng thương mại điện tử tối giản thuộc môn Công nghệ lập trình hiện đại, xây dựng với React 19,
          TypeScript và React Router.
        </p>
        <Link to="/" className="btn">
          Khám phá sản phẩm
        </Link>
      </div>
    </div>
  );
}
