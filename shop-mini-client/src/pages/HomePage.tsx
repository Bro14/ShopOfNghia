import { useEffect, useState } from "react";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import Pagination from "../components/Pagination";
import type { Category, ProductPage, ProductSort } from "../types/api";
import { getCategories, getProducts } from "../services/productService";
import { getErrorMessage } from "../services/api";

export default function HomePage() {
  const [data, setData] = useState<ProductPage | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState<ProductSort>("newest");
  const [page, setPage] = useState(1);

  const queryKey = `${keyword}|${categoryId}|${sort}|${page}`;
  const loading = loadedKey !== queryKey;

  // Danh mục: tải một lần
  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  // Sản phẩm: tải lại mỗi khi điều kiện lọc hoặc trang thay đổi
  useEffect(() => {
    let cancelled = false;
    // Chờ 400 ms sau lần gõ cuối mới gọi API (debounce)
    const timer = setTimeout(() => {
      getProducts({
        keyword: keyword || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        sort,
        page,
        limit: 8,
      })
        .then((res) => {
          if (!cancelled) {
            setData(res);
            setError("");
          }
        })
        .catch((err) => {
          if (!cancelled) setError(getErrorMessage(err));
        })
        .finally(() => {
          if (!cancelled) setLoadedKey(queryKey);
        });
    }, 400);
    // Hàm dọn dẹp: hủy lần gọi cũ nếu người dùng gõ tiếp
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [keyword, categoryId, sort, page, queryKey]);

  // Đổi bộ lọc thì quay về trang 1
  const changeFilter = (fn: () => void) => {
    fn();
    setPage(1);
  };

  const handleReset = () => {
    setKeyword("");
    setCategoryId("");
    setSort("newest");
    setPage(1);
  };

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
              <strong>{data?.total ?? "—"}</strong>
              <span>Sản phẩm</span>
            </div>
            <div className="hero-stat">
              <strong>{categories.length || "—"}</strong>
              <span>Danh mục</span>
            </div>
          </div>
        </div>
      </section>

      <SearchBar
        keyword={keyword}
        categoryId={categoryId}
        sort={sort}
        categories={categories}
        onKeywordChange={(v) => changeFilter(() => setKeyword(v))}
        onCategoryChange={(v) => changeFilter(() => setCategoryId(v))}
        onSortChange={(v) => changeFilter(() => setSort(v))}
        onReset={handleReset}
      />

      {error && (
        <div className="container">
          <div className="status-card error">
            <h2>Không thể tải dữ liệu</h2>
            <p>{error}</p>
          </div>
        </div>
      )}

      {loading && !data && !error && (
        <div className="container">
          <div className="product-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="skeleton-card">
                <div className="skeleton-box skeleton-img" />
                <div className="skeleton-box skeleton-line short" />
                <div className="skeleton-box skeleton-line medium" />
                <div className="skeleton-box skeleton-line short" />
              </div>
            ))}
          </div>
        </div>
      )}

      {data && (
        <div className={loading ? "loading-fade" : ""}>
          <ProductList title="Danh sách sản phẩm" items={data.items} />
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </div>
      )}
    </>
  );
}
