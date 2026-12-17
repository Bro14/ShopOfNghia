import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";
import { flyToCart } from "../utils/flyToCart";

type Props = {
  product: Product;
  onQuickView?: (product: Product) => void;
};

export default function ProductCard({ product, onQuickView }: Props) {
  const { add } = useCart();
  const { showToast } = useToast();
  const imgRef = useRef<HTMLImageElement>(null);
  const [justAdded, setJustAdded] = useState(false);

  const outOfStock = product.stock === 0;
  const lowStock = product.stock >= 1 && product.stock <= 5;

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 1200);
    return () => clearTimeout(t);
  }, [justAdded]);

  const handleAdd = () => {
    flyToCart(imgRef.current, () => {
      add(product);
      setJustAdded(true);
      showToast(`Đã thêm "${product.name}" vào giỏ hàng`);
    });
  };

  return (
    <article className="product-card">
      <div className="product-media">
        <Link to={`/products/${product.id}`} className="product-thumb">
          <img
            ref={imgRef}
            src={product.image || "https://placehold.co/400x300?text=ShopOfNghia"}
            alt={product.name}
            loading="lazy"
          />
          {outOfStock && <span className="product-badge badge-out">Hết hàng</span>}
          {lowStock && <span className="product-badge badge-low">Còn {product.stock}</span>}
        </Link>
        {onQuickView && (
          <button
            type="button"
            className="quick-view-btn"
            aria-label={`Xem nhanh ${product.name}`}
            onClick={() => onQuickView(product)}
          >
            Xem nhanh
          </button>
        )}
      </div>

      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <Link to={`/products/${product.id}`} className="product-title">
          {product.name}
        </Link>
        {Boolean(product.reviewCount) && (
          <div className="card-rating">
            <span className="star-inline">★</span>
            <strong>{product.avgRating?.toFixed(1)}</strong>
            <span>({product.reviewCount})</span>
          </div>
        )}
        <p className="product-price">{formatPrice(product.price)}</p>
        <button
          type="button"
          className={justAdded ? "btn btn-added" : "btn"}
          disabled={outOfStock}
          onClick={handleAdd}
        >
          {outOfStock ? "Tạm hết hàng" : justAdded ? "Đã thêm ✓" : "Thêm vào giỏ"}
        </button>
      </div>
    </article>
  );
}
