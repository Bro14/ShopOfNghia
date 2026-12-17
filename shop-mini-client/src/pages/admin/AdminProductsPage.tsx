import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Product } from "../../data/products";
import type { Category } from "../../types/api";
import type { User, UserRole } from "../../types/auth";
import {
  createProduct,
  deleteProduct,
  getCategories,
  getProducts,
  updateProduct,
  uploadProductImage,
} from "../../services/productService";
import type { ProductInput } from "../../services/productService";
import { deleteUser, getUsers, updateUserRole } from "../../services/userService";
import { getErrorMessage } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { formatPrice } from "../../utils/format";

const EMPTY: ProductInput = {
  name: "",
  price: 0,
  stock: 0,
  categoryId: 0,
  image: "",
  description: "",
  isFeatured: false,
};

type AdminTab = "products" | "categories" | "users";
type StockFilter = "all" | "in_stock" | "low_stock" | "out_of_stock";
const PAGE_SIZE = 8;

export default function AdminProductsPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState<AdminTab>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [deleteUserTarget, setDeleteUserTarget] = useState<User | null>(null);

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [page, setPage] = useState(1);

  const [form, setForm] = useState<ProductInput>(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(() => {
    getProducts({ limit: 50, sort: "newest" })
      .then((res) => setProducts(res.items))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const loadUsers = useCallback(() => {
    getUsers()
      .then(setUsers)
      .catch((err) => showToast(getErrorMessage(err), "error"));
  }, [showToast]);

  useEffect(() => {
    load();
    loadUsers();
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, [load, loadUsers]);

  const handleRoleChange = async (u: User, role: UserRole) => {
    try {
      const updated = await updateUserRole(u.id, role);
      setUsers((prev) => prev.map((item) => (item.id === u.id ? updated : item)));
      showToast(`Đã đổi quyền "${u.fullName}" thành ${role}`);
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const confirmDeleteUser = async () => {
    if (!deleteUserTarget) return;
    setDeleting(true);
    try {
      await deleteUser(deleteUserTarget.id);
      setUsers((prev) => prev.filter((item) => item.id !== deleteUserTarget.id));
      showToast(`Đã xóa tài khoản "${deleteUserTarget.email}"`, "info");
      setDeleteUserTarget(null);
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setDeleting(false);
    }
  };

  const resetForm = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const handleEdit = (p: Product) => {
    setTab("products");
    setEditingId(p.id);
    setForm({
      name: p.name,
      price: p.price,
      stock: p.stock,
      categoryId: p.categoryId ?? 0,
      image: p.image || "",
      description: p.description || "",
      isFeatured: Boolean(p.isFeatured),
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (editingId) {
        await updateProduct(editingId, form);
        showToast("Đã cập nhật sản phẩm");
      } else {
        await createProduct(form);
        showToast("Đã thêm sản phẩm mới");
      }
      resetForm();
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    try {
      await deleteProduct(deleteTarget.id);
      showToast(`Đã xóa "${deleteTarget.name}"`, "info");
      if (editingId === deleteTarget.id) resetForm();
      setDeleteTarget(null);
      load();
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      showToast(msg, "error");
    } finally {
      setDeleting(false);
    }
  };

  const inStockCount = products.filter((p) => p.stock > 5).length;
  const lowStockCount = products.filter((p) => p.stock >= 1 && p.stock <= 5).length;
  const outStockCount = products.filter((p) => p.stock === 0).length;

  const filteredProducts = products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchText =
      !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    const matchCat = !catFilter || String(p.categoryId) === catFilter;
    const matchStock =
      stockFilter === "all" ||
      (stockFilter === "in_stock" && p.stock > 5) ||
      (stockFilter === "low_stock" && p.stock >= 1 && p.stock <= 5) ||
      (stockFilter === "out_of_stock" && p.stock === 0);
    return matchText && matchCat && matchStock;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="container admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-head">
          <span className="product-category">Admin Console</span>
          <h2>Quản lý cửa hàng</h2>
        </div>

        <nav className="admin-nav" aria-label="Menu quản trị">
          <button
            type="button"
            className={tab === "products" ? "admin-nav-item active" : "admin-nav-item"}
            onClick={() => setTab("products")}
          >
            <span>Sản phẩm</span>
            <span className="admin-nav-count">{products.length}</span>
          </button>
          <button
            type="button"
            className={tab === "categories" ? "admin-nav-item active" : "admin-nav-item"}
            onClick={() => setTab("categories")}
          >
            <span>Danh mục</span>
            <span className="admin-nav-count">{categories.length}</span>
          </button>
          <button
            type="button"
            className={tab === "users" ? "admin-nav-item active" : "admin-nav-item"}
            onClick={() => setTab("users")}
          >
            <span>Tài khoản</span>
            <span className="admin-nav-count">{users.length}</span>
          </button>
        </nav>

        <form className="form admin-form" onSubmit={handleSubmit}>
          <h3>{editingId ? `Sửa sản phẩm #${editingId}` : "Thêm sản phẩm mới"}</h3>

          <label>
            Tên sản phẩm
            <input
              placeholder="Ví dụ: Áo thun basic"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>

          <div className="form-row-2">
            <label>
              Giá (VNĐ)
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                required
              />
            </label>
            <label>
              Tồn kho
              <input
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                required
              />
            </label>
          </div>

          <label>
            Danh mục
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
              required
            >
              <option value={0}>-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Đường dẫn ảnh
            <div className="admin-upload-row">
              <input
                placeholder="/images/ao-thun.jpg hoặc chọn file..."
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
              <label className="upload-btn">
                {uploading ? "Đang tải..." : "Chọn ảnh"}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  disabled={uploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploading(true);
                    setError("");
                    try {
                      const url = await uploadProductImage(file);
                      setForm((prev) => ({ ...prev, image: url }));
                      showToast("Đã tải ảnh lên máy chủ");
                    } catch (err) {
                      setError(getErrorMessage(err));
                    } finally {
                      setUploading(false);
                      e.target.value = "";
                    }
                  }}
                />
              </label>
            </div>
          </label>

          {form.image.trim() && (
            <div className="admin-img-preview">
              <img
                src={form.image}
                alt="Xem trước ảnh sản phẩm"
                onError={(e) => {
                  e.currentTarget.src = "https://placehold.co/400x300?text=Preview";
                }}
              />
            </div>
          )}

          <label>
            Mô tả
            <textarea
              rows={2}
              placeholder="Mô tả ngắn về chất liệu, kích thước..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>

          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            />
            <span>Đưa lên Sản phẩm nổi bật (Trang chủ)</span>
          </label>

          {error && <p className="form-error">{error}</p>}

          <div className="admin-form-actions">
            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? "Đang lưu..." : editingId ? "Lưu thay đổi" : "Thêm sản phẩm"}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Hủy
              </button>
            )}
          </div>
        </form>
      </aside>

      <div className="admin-main">
        <div className="admin-stats">
          <button
            type="button"
            className={stockFilter === "all" ? "stat-card active" : "stat-card"}
            onClick={() => {
              setTab("products");
              setStockFilter("all");
              setPage(1);
            }}
          >
            <span>Tổng sản phẩm</span>
            <strong>{products.length}</strong>
          </button>
          <button
            type="button"
            className={stockFilter === "in_stock" ? "stat-card active" : "stat-card"}
            onClick={() => {
              setTab("products");
              setStockFilter("in_stock");
              setPage(1);
            }}
          >
            <span>Còn nhiều (&gt;5)</span>
            <strong>{inStockCount}</strong>
          </button>
          <button
            type="button"
            className={stockFilter === "low_stock" ? "stat-card warn active" : "stat-card warn"}
            onClick={() => {
              setTab("products");
              setStockFilter("low_stock");
              setPage(1);
            }}
          >
            <span>Sắp hết hàng</span>
            <strong>{lowStockCount}</strong>
          </button>
          <button
            type="button"
            className={stockFilter === "out_of_stock" ? "stat-card danger active" : "stat-card danger"}
            onClick={() => {
              setTab("products");
              setStockFilter("out_of_stock");
              setPage(1);
            }}
          >
            <span>Hết hàng</span>
            <strong>{outStockCount}</strong>
          </button>
        </div>

        {tab === "products" ? (
          <div className="cart-card">
            <div className="admin-table-bar">
              <div>
                <h3>Danh sách sản phẩm</h3>
                <span className="section-count">
                  Hiển thị {pagedProducts.length}/{filteredProducts.length} sản phẩm
                </span>
              </div>
              <div className="admin-filters">
                <input
                  type="search"
                  aria-label="Tìm sản phẩm trong quản trị"
                  placeholder="Tìm theo tên..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
                <select
                  aria-label="Lọc theo danh mục"
                  value={catFilter}
                  onChange={(e) => {
                    setCatFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Tất cả danh mục</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="table-scroll">
              <table className="order-table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Danh mục</th>
                    <th>Giá</th>
                    <th>Kho</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedProducts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="admin-empty-cell">
                        Không có sản phẩm nào khớp với bộ lọc hiện tại.
                      </td>
                    </tr>
                  ) : (
                    pagedProducts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="admin-prod-cell">
                            <img
                              src={p.image || "https://placehold.co/80x60?text=Shop"}
                              alt={p.name}
                            />
                            <div>
                              <strong>{p.name}</strong>
                              <span>
                                ID #{p.id}
                                {p.isFeatured ? " · ★ Nổi bật" : ""}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>{p.category}</td>
                        <td className="admin-price-cell">{formatPrice(p.price)}</td>
                        <td>
                          <span
                            className={`stock-pill ${p.stock === 0 ? "out" : p.stock <= 5 ? "low" : ""}`}
                          >
                            {p.stock === 0 ? "Hết" : p.stock}
                          </span>
                        </td>
                        <td className="admin-actions">
                          <button type="button" className="admin-edit-btn" onClick={() => handleEdit(p)}>
                            Sửa
                          </button>
                          <button type="button" className="link-btn" onClick={() => setDeleteTarget(p)}>
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="admin-pagination">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← Trước
                </button>
                <span>
                  Trang {safePage}/{totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Sau →
                </button>
              </div>
            )}
          </div>
        ) : tab === "categories" ? (
          <div className="cart-card">
            <div className="admin-table-bar">
              <div>
                <h3>Danh mục sản phẩm</h3>
                <span className="section-count">{categories.length} danh mục đang hoạt động</span>
              </div>
            </div>
            <div className="table-scroll">
              <table className="order-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Tên danh mục</th>
                    <th>Số sản phẩm</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => {
                    const countInCat = products.filter((p) => p.categoryId === c.id).length;
                    return (
                      <tr key={c.id}>
                        <td>#{c.id}</td>
                        <td>
                          <strong>{c.name}</strong>
                        </td>
                        <td>{countInCat} sản phẩm</td>
                        <td>
                          <button
                            type="button"
                            className="admin-edit-btn"
                            onClick={() => {
                              setCatFilter(String(c.id));
                              setTab("products");
                              setPage(1);
                            }}
                          >
                            Xem sản phẩm
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="cart-card">
            <div className="admin-table-bar">
              <div>
                <h3>Quản lý tài khoản</h3>
                <span className="section-count">{users.length} tài khoản đã đăng ký</span>
              </div>
              <div className="admin-filters">
                <input
                  type="search"
                  aria-label="Tìm tài khoản"
                  placeholder="Tìm theo tên hoặc email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="table-scroll">
              <table className="order-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Họ tên</th>
                    <th>Tài khoản / Email</th>
                    <th>Vai trò</th>
                    <th>Ngày tạo</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {users
                    .filter((u) => {
                      const q = userSearch.trim().toLowerCase();
                      return (
                        !q ||
                        u.fullName.toLowerCase().includes(q) ||
                        u.email.toLowerCase().includes(q)
                      );
                    })
                    .map((u) => {
                      const isSelf = u.id === currentUser?.id;
                      return (
                        <tr key={u.id}>
                          <td>#{u.id}</td>
                          <td>
                            <strong>{u.fullName}</strong>
                            {isSelf && <span className="review-verified"> Bạn</span>}
                          </td>
                          <td>{u.email}</td>
                          <td>
                            <select
                              aria-label={`Vai trò của ${u.fullName}`}
                              value={u.role}
                              disabled={isSelf}
                              onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                            >
                              <option value="customer">customer</option>
                              <option value="admin">admin</option>
                            </select>
                          </td>
                          <td>
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString("vi-VN") : "—"}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="link-btn"
                              disabled={isSelf}
                              onClick={() => setDeleteUserTarget(u)}
                            >
                              Xóa
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {deleteUserTarget && (
        <div
          className="modal-backdrop"
          onClick={() => !deleting && setDeleteUserTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận xóa tài khoản"
        >
          <div className="modal-card confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Xác nhận xóa tài khoản</h3>
            <p>
              Bạn có chắc muốn xóa tài khoản <strong>{deleteUserTarget.email}</strong> (
              {deleteUserTarget.fullName})?
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={deleting}
                onClick={() => setDeleteUserTarget(null)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={deleting}
                onClick={confirmDeleteUser}
              >
                {deleting ? "Đang xóa..." : "Xóa tài khoản"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="modal-backdrop"
          onClick={() => !deleting && setDeleteTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận xóa sản phẩm"
        >
          <div className="modal-card confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Xác nhận xóa sản phẩm</h3>
            <p>
              Bạn có chắc muốn xóa <strong>{deleteTarget.name}</strong> (#{deleteTarget.id})? Nếu sản phẩm đã từng nằm trong đơn hàng, hệ thống sẽ giữ lại để bảo toàn lịch sử đơn.
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={deleting}
                onClick={confirmDelete}
              >
                {deleting ? "Đang xóa..." : "Xóa sản phẩm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
