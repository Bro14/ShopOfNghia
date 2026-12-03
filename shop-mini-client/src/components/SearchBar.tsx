import type { SortOrder } from "../utils/product";

type Props = {
  keyword: string;
  category: string;
  sort: SortOrder | "";
  inStockOnly: boolean;
  categories: string[];
  onKeywordChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: SortOrder | "") => void;
  onInStockOnlyChange: (value: boolean) => void;
};

export default function SearchBar(props: Props) {
  return (
    <div className="container search-section">
      <div className="search-bar">
        <div className="search-input-wrap">
          <svg
            className="search-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            aria-label="Tìm sản phẩm"
            placeholder="Tìm sản phẩm theo tên..."
            value={props.keyword}
            onChange={(e) => props.onKeywordChange(e.target.value)}
          />
        </div>
        <select
          aria-label="Lọc theo danh mục"
          value={props.category}
          onChange={(e) => props.onCategoryChange(e.target.value)}
        >
          <option value="">Tất cả danh mục</option>
          {props.categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          aria-label="Sắp xếp theo giá"
          value={props.sort}
          onChange={(e) => props.onSortChange(e.target.value as SortOrder | "")}
        >
          <option value="">Sắp xếp mặc định</option>
          <option value="asc">Giá tăng dần</option>
          <option value="desc">Giá giảm dần</option>
        </select>
        <button
          type="button"
          className={props.inStockOnly ? "filter-toggle active" : "filter-toggle"}
          aria-pressed={props.inStockOnly}
          onClick={() => props.onInStockOnlyChange(!props.inStockOnly)}
        >
          Chỉ hiện còn hàng
        </button>
      </div>
    </div>
  );
}
