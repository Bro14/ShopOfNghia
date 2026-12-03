import { useEffect, useState } from "react";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import { filterProducts, getCategories } from "../utils/product";
import type { SortOrder } from "../utils/product";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);

  // Gọi dữ liệu một lần khi trang được hiển thị (mảng phụ thuộc rỗng)
  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container">
        <div className="product-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="skeleton-card">
              <div className="skeleton-box skeleton-img" />
              <div className="skeleton-box skeleton-line short" />
              <div className="skeleton-box skeleton-line medium" />
              <div className="skeleton-box skeleton-line short" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="status-card error">
          <h2>Không thể tải dữ liệu</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const categories = getCategories(products);
  const visible = filterProducts(products, {
    keyword,
    category: category || undefined,
    sort: sort || undefined,
    inStockOnly,
  });

  return (
    <>
      <section className="container hero">
        <div className="hero-card">
          <div>
            <span className="hero-eyebrow">ShopOfNghia Store</span>
            <h1>Sản phẩm thiết yếu, tối giản &amp; chất lượng</h1>
            <p>
              Khám phá bộ sưu tập thời trang, điện tử và phụ kiện hằng ngày với giá minh bạch và giao nhanh toàn quốc.
            </p>
          </div>
          <div className="hero-stats">
            <div className="hero-stat">
              <strong>{products.length}</strong>
              <span>Sản phẩm</span>
            </div>
            <div className="hero-stat">
              <strong>{categories.length}</strong>
              <span>Danh mục</span>
            </div>
          </div>
        </div>
      </section>

      <SearchBar
        keyword={keyword}
        category={category}
        sort={sort}
        inStockOnly={inStockOnly}
        categories={categories}
        onKeywordChange={setKeyword}
        onCategoryChange={setCategory}
        onSortChange={setSort}
        onInStockOnlyChange={setInStockOnly}
      />
      <ProductList title="Danh sách sản phẩm" items={visible} />
    </>
  );
}
