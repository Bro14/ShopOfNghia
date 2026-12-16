import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";

type Props = {
  product: Product | null;
  onClose: () => void;
};

export default function QuickViewModal({ product, onClose }: Props) {
  const { add } = useCart();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const outOfStock = product.stock === 0;
  const lowStock = product.stock >= 1 && product.stock <= 5;

  const handleAdd = () => {
    add(product, quantity);
    showToast(`Đã thêm ${quantity} × "${product.name}" vào giỏ hàng`);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={product.name}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" aria-label="Đóng xem nhanh" onClick={onClose}>
          ✕
        </button>
        <div className="modal-grid">
          <div className="modal-media">
            <img
              src={product.image || "https://placehold.co/400x300?text=ShopOfNghia"}
              alt={product.name}
            />
          </div>
          <div className="modal-body">
            <span className="product-category">{product.category}</span>
            <h2>{product.name}</h2>
            <p className="product-price modal-price">{formatPrice(product.price)}</p>
            <p className="detail-desc">
              {product.description || "Sản phẩm thiết yếu tối giản, chất lượng cao tại ShopOfNghia."}
            </p>
            <span className={`stock-pill ${outOfStock ? "out" : lowStock ? "low" : ""}`}>
              {outOfStock
                ? "Tạm hết hàng"
                : lowStock
                  ? `Sắp hết hàng · Còn ${product.stock}`
                  : `Còn ${product.stock} sản phẩm`}
            </span>

            {!outOfStock && (
              <div className="modal-actions">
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
                <button type="button" className="btn" onClick={handleAdd}>
                  Thêm vào giỏ hàng
                </button>
              </div>
            )}

            <Link to={`/products/${product.id}`} className="modal-detail-link" onClick={onClose}>
              Xem chi tiết đầy đủ →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
