import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getMyOrders } from "../services/orderService";
import type { OrderSummary } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyOrders()
      .then(setOrders)
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) {
    return (
      <div className="container">
        <div className="status-card error">
          <h2>Không tải được đơn hàng</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!orders) {
    return (
      <div className="container">
        <div className="status-card">
          <p>Đang tải danh sách đơn hàng...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="section-head">
        <h2 className="section-title">Đơn hàng của tôi</h2>
        <span className="section-count">{orders.length} đơn hàng</span>
      </div>

      {orders.length === 0 ? (
        <div className="status-card">
          <p>Bạn chưa có đơn hàng nào.</p>
          <Link to="/" className="btn">
            Mua sắm ngay
          </Link>
        </div>
      ) : (
        <div className="cart-card">
          <div className="table-scroll">
            <table className="order-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Ngày đặt</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link to={`/orders/${o.id}`} className="order-link">
                        #{o.id}
                      </Link>
                    </td>
                    <td>{new Date(o.createdAt).toLocaleString("vi-VN")}</td>
                    <td className="admin-price-cell">{formatPrice(o.total)}</td>
                    <td>
                      <span className="status-pill">{o.status}</span>
                    </td>
                    <td>
                      <Link to={`/orders/${o.id}`} className="btn btn-secondary btn-sm">
                        Xem chi tiết
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
