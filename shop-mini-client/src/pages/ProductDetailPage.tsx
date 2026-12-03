import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Product } from "../data/products";
import { getProductById } from "../services/productService";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import { flyToCart } from "../utils/flyToCart";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const imgRef = useRef<HTMLImageElement>(null);

  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [loadedId, setLoadedId] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);

  const loading = loadedId !== id;

  // Chạy lại mỗi khi id trên URL thay đổi
  useEffect(() => {
    let cancelled = false;
    getProductById(Number(id))
      .then((p) => {
        if (!cancelled) setProduct(p);
      })
      .finally(() => {
        if (!cancelled) setLoadedId(id);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container">
        <div className="status-card">
          <p>Đang tải thông tin sản phẩm...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container">
        <div className="status-card">
          <h2>Không tìm thấy sản phẩm</h2>
          <p>Sản phẩm bạn tìm kiếm có thể đã bị xóa hoặc đường dẫn không đúng.</p>
          <Link to="/" className="btn">
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  const handleBuy = () => {
    add(product, quantity);
    navigate("/cart");
  };

  const stockClass = product.stock === 0 ? "out" : product.stock <= 5 ? "low" : "";

  return (
    <div className="container">
      <Link to="/" className="back-link">
        ← Quay lại danh sách sản phẩm
      </Link>
      <div className="detail">
        <div className="detail-media">
          <img ref={imgRef} src={product.image} alt={product.name} />
        </div>
        <div className="detail-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-price detail-price">{formatPrice(product.price)}</p>
          {product.description && <p className="detail-desc">{product.description}</p>}
          <span className={`stock-pill ${stockClass}`}>
            {product.stock === 0
              ? "Hết hàng"
              : product.stock <= 5
                ? `Sắp hết hàng · Còn ${product.stock} sản phẩm`
                : `Còn ${product.stock} sản phẩm`}
          </span>

          {product.stock > 0 && (
            <div className="detail-actions">
              <input
                type="number"
                aria-label="Số lượng"
                min={1}
                max={product.stock}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.min(product.stock, Math.max(1, Number(e.target.value) || 1)))
                }
              />
              <button className="btn" onClick={handleBuy}>
                Mua ngay
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => flyToCart(imgRef.current, () => add(product, quantity))}
              >
                Thêm vào giỏ
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
