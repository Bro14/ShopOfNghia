import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Product } from "../data/products";
import { getProductById, getProducts } from "../services/productService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";
import { flyToCart } from "../utils/flyToCart";
import ProductCard from "../components/ProductCard";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { showToast } = useToast();
  const imgRef = useRef<HTMLImageElement>(null);

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [loadedId, setLoadedId] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);

  const loading = loadedId !== id;

  useEffect(() => {
    let cancelled = false;
    getProductById(Number(id))
      .then((p) => {
        if (cancelled) return;
        setProduct(p);
        setError("");
        setQuantity(1);
        if (p.categoryId) {
          getProducts({ categoryId: p.categoryId, limit: 5 })
            .then((res) => {
              if (!cancelled) {
                setRelated(res.items.filter((item) => item.id !== p.id).slice(0, 4));
              }
            })
            .catch(() => {
              if (!cancelled) setRelated([]);
            });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setProduct(null);
          setRelated([]);
          setError(getErrorMessage(err));
        }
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

  if (error || !product) {
    return (
      <div className="container">
        <div className="status-card error">
          <h2>Không thể hiển thị sản phẩm</h2>
          <p>{error || "Không tìm thấy sản phẩm"}</p>
          <Link to="/" className="btn">
            ← Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  const handleBuy = () => {
    add(product, quantity);
    navigate("/cart");
  };

  const handleAddToCart = () => {
    flyToCart(imgRef.current, () => {
      add(product, quantity);
      showToast(`Đã thêm ${quantity} × "${product.name}" vào giỏ hàng`);
    });
  };

  const stockClass = product.stock === 0 ? "out" : product.stock <= 5 ? "low" : "";

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <strong>{product.name}</strong>
      </nav>

      <div className="detail">
        <div className="detail-media">
          <img
            ref={imgRef}
            src={product.image || "https://placehold.co/400x300?text=ShopOfNghia"}
            alt={product.name}
          />
        </div>
        <div className="detail-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-price detail-price">{formatPrice(product.price)}</p>
          <p className="detail-desc">
            {product.description || "Sản phẩm thiết yếu tối giản, chất lượng cao tại ShopOfNghia."}
          </p>
          <span className={`stock-pill ${stockClass}`}>
            {product.stock === 0
              ? "Tạm hết hàng"
              : product.stock <= 5
                ? `Sắp hết hàng · Còn ${product.stock} sản phẩm`
                : `Còn ${product.stock} sản phẩm`}
          </span>

          {product.stock > 0 && (
            <div className="detail-actions">
              <div className="qty">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                >
                  +
                </button>
              </div>
              <button type="button" className="btn" onClick={handleBuy}>
                Mua ngay
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleAddToCart}>
                Thêm vào giỏ
              </button>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="section-block related-block">
          <div className="section-head">
            <h2 className="section-title">Sản phẩm liên quan</h2>
            <span className="section-count">{related.length} gợi ý</span>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
