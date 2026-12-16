import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Product } from "../../data/products";
import type { Category } from "../../types/api";
import {
  createProduct,
  deleteProduct,
  getCategories,
  getProducts,
  updateProduct,
} from "../../services/productService";
import type { ProductInput } from "../../services/productService";
import { getErrorMessage } from "../../services/api";
import { useToast } from "../../hooks/useToast";
import { formatPrice } from "../../utils/format";

const EMPTY: ProductInput = {
  name: "",
  price: 0,
  stock: 0,
  categoryId: 0,
  image: "",
  description: "",
};

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<ProductInput>(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(() => {
    getProducts({ limit: 50, sort: "newest" })
      .then((res) => setProducts(res.items))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    load();
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, [load]);

  const resetForm = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const handleEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      price: p.price,
      stock: p.stock,
      categoryId: p.categoryId ?? 0,
      image: p.image || "",
      description: p.description || "",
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

  const handleDelete = async (p: Product) => {
    if (!confirm(`Xóa "${p.name}"?`)) return;
    setError("");
    try {
      await deleteProduct(p.id);
      showToast(`Đã xóa "${p.name}"`, "info");
      load();
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      showToast(msg, "error");
    }
  };

  const lowStockCount = products.filter((p) => p.stock >= 1 && p.stock <= 5).length;
  const outStockCount = products.filter((p) => p.stock === 0).length;
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      p.category.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="container admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-head">
          <span className="product-category">Admin Console</span>
          <h2>Quản lý cửa hàng</h2>
        </div>
        <nav className="admin-nav">
          <span className="admin-nav-item active">Sản phẩm ({products.length})</span>
          <span className="admin-nav-item">Danh mục ({categories.length})</span>
        </nav>

        <form className="form admin-form" onSubmit={handleSubmit}>
          <h3>{editingId ? `Sửa sản phẩm #${editingId}` : "Thêm sản phẩm mới"}</h3>

          <label>
            Tên sản phẩm
            <input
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
            <input
              placeholder="/images/ao-thun.jpg"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
          </label>

          <label>
            Mô tả
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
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
          <div className="stat-card">
            <span>Tổng sản phẩm</span>
            <strong>{products.length}</strong>
          </div>
          <div className="stat-card">
            <span>Danh mục</span>
            <strong>{categories.length}</strong>
          </div>
          <div className="stat-card warn">
            <span>Sắp hết hàng</span>
            <strong>{lowStockCount}</strong>
          </div>
          <div className="stat-card danger">
            <span>Hết hàng</span>
            <strong>{outStockCount}</strong>
          </div>
        </div>

        <div className="cart-card">
          <div className="admin-table-bar">
            <h3>Danh sách sản phẩm</h3>
            <input
              type="search"
              placeholder="Lọc nhanh theo tên hoặc danh mục..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="table-scroll">
            <table className="order-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Sản phẩm</th>
                  <th>Danh mục</th>
                  <th>Giá</th>
                  <th>Kho</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td>#{p.id}</td>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td>
                      <span className={`stock-pill ${p.stock === 0 ? "out" : p.stock <= 5 ? "low" : ""}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="admin-actions">
                      <button type="button" className="admin-edit-btn" onClick={() => handleEdit(p)}>
                        Sửa
                      </button>
                      <button type="button" className="link-btn" onClick={() => handleDelete(p)}>
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
