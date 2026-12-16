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
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductInput>(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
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
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      if (editingId) {
        await updateProduct(editingId, form);
        setMessage("Đã cập nhật sản phẩm");
      } else {
        await createProduct(form);
        setMessage("Đã thêm sản phẩm");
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
    setMessage("");
    try {
      await deleteProduct(p.id);
      setMessage("Đã xóa sản phẩm");
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container admin-layout">
      <form className="form" onSubmit={handleSubmit}>
        <h2>{editingId ? `Sửa sản phẩm #${editingId}` : "Thêm sản phẩm mới"}</h2>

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
            placeholder="/images/ao-thun.jpg hoặc https://..."
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />
        </label>

        <label>
          Mô tả
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>

        {error && <p className="form-error">{error}</p>}
        {message && <p className="form-success">{message}</p>}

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

      <div className="cart-card">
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
            {products.map((p) => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{formatPrice(p.price)}</td>
                <td>{p.stock}</td>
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
  );
}
