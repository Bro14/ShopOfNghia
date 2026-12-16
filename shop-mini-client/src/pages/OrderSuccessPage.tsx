import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Order } from "../types/api";
import { getOrderById } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [loadedId, setLoadedId] = useState<string | undefined>(undefined);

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
        <div className="order-success-head">
          <span className="stock-pill">Đặt hàng thành công</span>
          <h1>Đơn hàng #{order.id}</h1>
          <p>
            Người nhận: <strong>{order.customerName}</strong> · SĐT: <strong>{order.phone}</strong>
          </p>
          <p>Địa chỉ giao hàng: {order.address}</p>
        </div>

        <div className="cart-card">
          <table className="order-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.productId}>
                  <td>{item.name}</td>
                  <td>{formatPrice(item.unitPrice)}</td>
                  <td>{item.quantity}</td>
                  <td>{formatPrice(item.unitPrice * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="order-success-foot">
          <p className="order-total">
            <span>Tổng thanh toán</span>
            <strong>{formatPrice(order.total)}</strong>
          </p>
          <Link to="/" className="btn">
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    </div>
  );
}
