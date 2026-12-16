import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";

export default function CartPage() {
  const { items, count, total, changeQuantity, remove, clear } = useCart();

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="status-card">
          <h2>Giỏ hàng đang trống</h2>
          <p>Hãy chọn thêm sản phẩm yêu thích để bắt đầu mua sắm.</p>
          <Link to="/" className="btn">
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="section-head">
        <h2 className="section-title">Giỏ hàng của bạn</h2>
        <div className="cart-head-actions">
          <span className="section-count">{count} sản phẩm</span>
          <button type="button" className="link-btn" onClick={clear}>
            Xóa tất cả
          </button>
        </div>
      </div>

      <div className="cart-layout">
        <div className="cart-card">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="cart-row">
              <img
                src={product.image || "https://placehold.co/400x300?text=ShopOfNghia"}
                alt={product.name}
              />
              <div className="cart-item-meta">
                <Link to={`/products/${product.id}`}>
                  <h3>{product.name}</h3>
                </Link>
                <p>{formatPrice(product.price)}</p>
              </div>
              <div className="qty">
                <button
                  aria-label={`Giảm số lượng ${product.name}`}
                  onClick={() => changeQuantity(product.id, quantity - 1)}
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  aria-label={`Tăng số lượng ${product.name}`}
                  onClick={() => changeQuantity(product.id, quantity + 1)}
                  disabled={quantity >= product.stock}
                >
                  +
                </button>
              </div>
              <div className="cart-subtotal">{formatPrice(product.price * quantity)}</div>
              <button className="link-btn" onClick={() => remove(product.id)}>
                Xóa
              </button>
            </div>
          ))}
        </div>

        <aside className="cart-summary-card">
          <h3>Tóm tắt đơn hàng</h3>
          <div className="summary-row">
            <span>Số lượng</span>
            <span>{count} sản phẩm</span>
          </div>
          <div className="summary-row">
            <span>Phí vận chuyển</span>
            <span>Miễn phí</span>
          </div>
          <div className="summary-total">
            <span>Tổng cộng</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <Link to="/checkout" className="btn">
            Đặt hàng
          </Link>
          <Link to="/" className="btn btn-secondary">
            Tiếp tục mua sắm
          </Link>
        </aside>
      </div>
    </div>
  );
}
