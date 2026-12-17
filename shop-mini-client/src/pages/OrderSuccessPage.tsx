import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router";
import type { Order } from "../types/api";
import { getOrderById } from "../services/orderService";
import { submitProductReview } from "../services/reviewService";
import { getErrorMessage } from "../services/api";
import { useToast } from "../hooks/useToast";
import { formatPrice } from "../utils/format";
import StarRating from "../components/StarRating";

type ReviewTarget = {
  productId: number;
  name: string;
};

export default function OrderSuccessPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [loadedId, setLoadedId] = useState<string | undefined>(undefined);

  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewedIds, setReviewedIds] = useState<number[]>([]);

  const loading = loadedId !== id;

  useEffect(() => {
    let cancelled = false;
    getOrderById(Number(id))
      .then((data) => {
        if (!cancelled) {
          setOrder(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setOrder(null);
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

  const openReview = (item: ReviewTarget) => {
    setReviewTarget(item);
    setRating(5);
    setComment("");
    setReviewError("");
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmitting(true);
    setReviewError("");
    try {
      await submitProductReview(reviewTarget.productId, { rating, comment });
      setReviewedIds((prev) =>
        prev.includes(reviewTarget.productId) ? prev : [...prev, reviewTarget.productId]
      );
      showToast(`Đã gửi đánh giá ${rating}★ cho "${reviewTarget.name}"`);
      setReviewTarget(null);
    } catch (err) {
      setReviewError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="status-card">
          <p>Đang tải thông tin đơn hàng...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container">
        <div className="status-card error">
          <h2>Không tìm thấy đơn hàng</h2>
          <p>{error || "Đơn hàng không tồn tại"}</p>
          <Link to="/" className="btn">
            ← Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="order-success-card">
        <Link to="/my-orders" className="back-link">
          ← Quay lại đơn hàng của tôi
        </Link>
        <div className="order-success-head">
          <div className="order-head-top">
            <span className="stock-pill">Trạng thái: {order.status}</span>
            <time className="section-count">
              {new Date(order.createdAt).toLocaleString("vi-VN")}
            </time>
          </div>
          <h1>Chi tiết đơn hàng #{order.id}</h1>
          <p>
            Người nhận: <strong>{order.customerName}</strong> · SĐT: <strong>{order.phone}</strong>
          </p>
          <p>Địa chỉ giao hàng: {order.address}</p>
        </div>

        <div className="cart-card">
          <div className="table-scroll">
            <table className="order-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Đơn giá</th>
                  <th>Số lượng</th>
                  <th>Thành tiền</th>
                  <th>Đánh giá</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => {
                  const done = reviewedIds.includes(item.productId);
                  return (
                    <tr key={item.productId}>
                      <td>
                        <Link to={`/products/${item.productId}`} className="order-link">
                          {item.name}
                        </Link>
                      </td>
                      <td>{formatPrice(item.unitPrice)}</td>
                      <td>{item.quantity}</td>
                      <td>{formatPrice(item.unitPrice * item.quantity)}</td>
                      <td>
                        <button
                          type="button"
                          className={done ? "admin-edit-btn" : "btn btn-secondary btn-sm"}
                          onClick={() => openReview({ productId: item.productId, name: item.name })}
                        >
                          {done ? "Đã đánh giá ★" : "Đánh giá ★"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="order-success-foot">
          <p className="order-total">
            <span>Tổng thanh toán</span>
            <strong>{formatPrice(order.total)}</strong>
          </p>
          <div className="featured-btns">
            <Link to="/my-orders" className="btn btn-secondary">
              Đơn hàng của tôi
            </Link>
            <Link to="/" className="btn">
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>

      {reviewTarget && (
        <div
          className="modal-backdrop"
          onClick={() => !submitting && setReviewTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Đánh giá ${reviewTarget.name}`}
        >
          <div className="modal-card confirm-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              aria-label="Đóng"
              onClick={() => setReviewTarget(null)}
            >
              ✕
            </button>
            <h3>Đánh giá: {reviewTarget.name}</h3>
            <form className="review-modal-form" onSubmit={handleReviewSubmit}>
              <div className="review-stars-field">
                <span>Số sao:</span>
                <StarRating value={rating} onChange={setRating} size={26} />
              </div>
              <label>
                Nhận xét sản phẩm
                <textarea
                  rows={3}
                  placeholder="Sản phẩm dùng thế nào? Bạn có hài lòng không?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </label>
              {reviewError && <p className="form-error">{reviewError}</p>}
              <div className="confirm-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={submitting}
                  onClick={() => setReviewTarget(null)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn" disabled={submitting}>
                  {submitting ? "Đang gửi..." : "Gửi đánh giá"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
