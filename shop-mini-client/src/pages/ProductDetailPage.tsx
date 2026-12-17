import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Product } from "../data/products";
import type { ProductReviewsResponse } from "../types/api";
import { getProductById, getProducts } from "../services/productService";
import { getProductReviews, submitProductReview } from "../services/reviewService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { flyToCart } from "../utils/flyToCart";
import ProductCard from "../components/ProductCard";
import StarRating from "../components/StarRating";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const imgRef = useRef<HTMLImageElement>(null);

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ProductReviewsResponse | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const [error, setError] = useState("");
  const [loadedId, setLoadedId] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);

  const loading = loadedId !== id;

  useEffect(() => {
    let cancelled = false;
    const prodId = Number(id);

    Promise.all([getProductById(prodId), getProductReviews(prodId).catch(() => null)])
      .then(([p, rev]) => {
        if (cancelled) return;
        setProduct(p);
        setReviews(rev);
        if (rev?.myReview) {
          setRating(rev.myReview.rating);
          setComment(rev.myReview.comment);
        } else {
          setRating(5);
          setComment("");
        }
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
          setReviews(null);
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadedId(id);
      });
    return () => {
      cancelled = true;
    };
  }, [id, user?.id]);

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

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setReviewError("");
    setSubmittingReview(true);
    try {
      const updated = await submitProductReview(product.id, { rating, comment });
      setReviews(updated);
      showToast("Đã lưu đánh giá sản phẩm!");
    } catch (err) {
      setReviewError(getErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  const stockClass = product.stock === 0 ? "out" : product.stock <= 5 ? "low" : "";
  const avgRating = reviews?.summary.avgRating ?? product.avgRating ?? 0;
  const reviewCount = reviews?.summary.count ?? product.reviewCount ?? 0;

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

          <div className="detail-rating-row">
            <StarRating value={avgRating} size={18} />
            <span>
              {reviewCount > 0
                ? `${avgRating.toFixed(1)} / 5 (${reviewCount} đánh giá)`
                : "Chưa có đánh giá"}
            </span>
          </div>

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

      {/* Đánh giá sản phẩm */}
      <section className="section-block reviews-section">
        <div className="section-head">
          <div>
            <h2 className="section-title">Đánh giá từ khách hàng</h2>
            <p className="section-sub">
              {reviewCount > 0
                ? `Trung bình ${avgRating.toFixed(1)} sao từ ${reviewCount} lượt mua đã xác nhận`
                : "Hãy là người đầu tiên đánh giá sau khi mua sản phẩm này"}
            </p>
          </div>
        </div>

        <div className="reviews-grid">
          <div className="review-box">
            {reviews?.canReview ? (
              <form className="form review-form" onSubmit={handleReviewSubmit}>
                <h3>{reviews.myReview ? "Cập nhật đánh giá của bạn" : "Viết đánh giá của bạn"}</h3>
                <div className="review-stars-field">
                  <span>Chọn số sao:</span>
                  <StarRating value={rating} onChange={setRating} size={24} />
                </div>
                <label>
                  Nhận xét
                  <textarea
                    rows={3}
                    placeholder="Chia sẻ trải nghiệm thực tế của bạn về sản phẩm..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </label>
                {reviewError && <p className="form-error">{reviewError}</p>}
                <button type="submit" className="btn" disabled={submittingReview}>
                  {submittingReview
                    ? "Đang gửi..."
                    : reviews.myReview
                      ? "Cập nhật đánh giá"
                      : "Gửi đánh giá"}
                </button>
              </form>
            ) : (
              <div className="review-gate-card">
                <h3>Đánh giá sản phẩm</h3>
                {user ? (
                  <p>
                    Chỉ tài khoản <strong>đã mua sản phẩm này</strong> mới có thể gửi đánh giá.
                  </p>
                ) : (
                  <>
                    <p>Vui lòng đăng nhập và mua sản phẩm để gửi đánh giá.</p>
                    <Link to="/login" className="btn btn-secondary">
                      Đăng nhập
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="review-list">
            {!reviews || reviews.items.length === 0 ? (
              <div className="empty-state">Chưa có đánh giá nào cho sản phẩm này.</div>
            ) : (
              reviews.items.map((item) => (
                <article key={item.id} className="review-card">
                  <div className="review-card-head">
                    <div>
                      <strong>{item.fullName}</strong>
                      <span className="review-verified">Đã mua hàng</span>
                    </div>
                    <time>{new Date(item.createdAt).toLocaleDateString("vi-VN")}</time>
                  </div>
                  <StarRating value={item.rating} size={16} />
                  {item.comment && <p>{item.comment}</p>}
                </article>
              ))
            )}
          </div>
        </div>
      </section>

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
