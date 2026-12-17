import { useEffect, useState } from "react";
import { Link } from "react-router";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import Pagination from "../components/Pagination";
import QuickViewModal from "../components/QuickViewModal";
import type { Product } from "../data/products";
import type { Category, ProductPage, ProductSort } from "../types/api";
import { getCategories, getProducts } from "../services/productService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

export default function HomePage() {
  const [data, setData] = useState<ProductPage | null>(null);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const [keyword, setKeyword] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState<ProductSort>("newest");
  const [page, setPage] = useState(1);

  const queryKey = `${keyword}|${categoryId}|${sort}|${page}`;
  const loading = loadedKey !== queryKey;

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
    getProducts({ featured: true, limit: 6 })
      .then((res) => setFeaturedProducts(res.items))
      .catch(() => setFeaturedProducts([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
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
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [keyword, categoryId, sort, page, queryKey]);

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

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const heroProducts = data?.items.slice(0, 3) ?? [];
  const isDefaultView = !keyword && !categoryId && sort === "newest" && page === 1;

  return (
    <>
      {/* Split Editorial Hero */}
      <section className="container hero-section">
        <div className="hero-split">
          <div className="hero-content">
            <span className="hero-eyebrow">ShopOfNghia · Bộ sưu tập chọn lọc</span>
            <h1>Everyday Essentials, Elevated.</h1>
            <p className="hero-subtitle">
              Khám phá những sản phẩm thiết yếu cho cuộc sống hiện đại. Chất lượng tốt, giá trị xứng đáng.
            </p>
            <div className="hero-cta-row">
              <button type="button" className="btn btn-lg" onClick={() => scrollToSection("catalog")}>
                Khám phá sản phẩm
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => scrollToSection(isDefaultView ? "featured" : "catalog")}
              >
                Sản phẩm nổi bật
              </button>
            </div>
            <div className="hero-metrics">
              <div>
                <strong>{data?.total ?? "12"}+</strong>
                <span>Sản phẩm chọn lọc</span>
              </div>
              <div>
                <strong>{categories.length || 4}</strong>
                <span>Danh mục chính</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Kiểm duyệt chất lượng</span>
              </div>
            </div>
          </div>

          <div className="hero-showcase" aria-label="Sản phẩm tiêu biểu">
            {heroProducts.length > 0 ? (
              <div className="hero-editorial-grid">
                <Link to={`/products/${heroProducts[0].id}`} className="hero-feature-main">
                  <img
                    src={heroProducts[0].image || "https://placehold.co/400x300?text=ShopOfNghia"}
                    alt={heroProducts[0].name}
                  />
                  <div className="hero-feature-caption">
                    <span>{heroProducts[0].category}</span>
                    <strong>{heroProducts[0].name}</strong>
                    <em>{formatPrice(heroProducts[0].price)}</em>
                  </div>
                </Link>
                <div className="hero-feature-stack">
                  {heroProducts.slice(1).map((p) => (
                    <Link key={p.id} to={`/products/${p.id}`} className="hero-mini-card">
                      <img
                        src={p.image || "https://placehold.co/400x300?text=ShopOfNghia"}
                        alt={p.name}
                      />
                      <div>
                        <strong>{p.name}</strong>
                        <span>{formatPrice(p.price)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="hero-showcase-placeholder" />
            )}
          </div>
        </div>
      </section>

      {/* Featured Spotlight */}
      {isDefaultView && featuredProducts.length > 0 && (
        <section id="featured" className="container section-block">
          <div className="section-head">
            <div>
              <h2 className="section-title">Sản phẩm nổi bật</h2>
              <p className="section-sub">Được quan tâm và lựa chọn nhiều nhất tuần này</p>
            </div>
          </div>
          <div className="featured-grid">
            {featuredProducts.map((p) => (
              <article key={p.id} className="featured-card">
                <Link to={`/products/${p.id}`} className="featured-media">
                  <img
                    src={p.image || "https://placehold.co/400x300?text=ShopOfNghia"}
                    alt={p.name}
                    loading="lazy"
                  />
                </Link>
                <div className="featured-body">
                  <span className="product-category">{p.category}</span>
                  <h3>
                    <Link to={`/products/${p.id}`}>{p.name}</Link>
                  </h3>
                  <p>{p.description || "Thiết kế tối giản, chất liệu bền đẹp cho sử dụng hằng ngày."}</p>
                  <div className="featured-foot">
                    <strong className="product-price">{formatPrice(p.price)}</strong>
                    <div className="featured-btns">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setQuickViewProduct(p)}
                      >
                        Xem nhanh
                      </button>
                      <Link to={`/products/${p.id}`} className="btn">
                        Chi tiết
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Main Catalog: Search + Grid + Pagination */}
      <section id="catalog" className="container section-block">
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
          <div className="status-card error">
            <h2>Không thể tải dữ liệu</h2>
            <p>{error}</p>
          </div>
        )}

        {loading && !data && !error && (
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
        )}

        {data && (
          <div className={loading ? "loading-fade" : ""}>
            <ProductList
              title="Tất cả sản phẩm"
              items={data.items}
              onQuickView={setQuickViewProduct}
            />
            <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
          </div>
        )}
      </section>

      {/* Trust Section */}
      <section className="container section-block">
        <div className="trust-grid">
          <div className="trust-item">
            <span className="trust-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
              </svg>
            </span>
            <div>
              <h4>Thanh toán an toàn</h4>
              <p>Xác thực đơn hàng minh bạch, bảo mật thông tin tài khoản.</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="3" width="15" height="13" rx="2" />
                <path d="M16 8h4l3 3v5h-7V8Z" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </span>
            <div>
              <h4>Giao hàng toàn quốc</h4>
              <p>Đóng gói cẩn thận và theo dõi trạng thái đơn trực tuyến.</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
            <div>
              <h4>Hỗ trợ khách hàng</h4>
              <p>Tư vấn nhanh chóng qua hotline và email hỗ trợ.</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m9 12 2 2 4-4" />
                <circle cx="12" cy="12" r="10" />
              </svg>
            </span>
            <div>
              <h4>Sản phẩm chất lượng</h4>
              <p>Kiểm tra tồn kho thực tế trước khi xác nhận đơn hàng.</p>
            </div>
          </div>
        </div>
      </section>

      <QuickViewModal
        key={quickViewProduct?.id ?? "none"}
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
