import type { Category, ProductSort } from "../types/api";
import CustomSelect from "./CustomSelect";

type Props = {
  keyword: string;
  categoryId: string;
  sort: ProductSort;
  categories: Category[];
  onKeywordChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: ProductSort) => void;
  onReset: () => void;
};

const SORT_OPTIONS = [
  { value: "newest", label: "Mới nhất" },
  { value: "price_asc", label: "Giá tăng dần" },
  { value: "price_desc", label: "Giá giảm dần" },
];

export default function SearchBar(props: Props) {
  const hasActiveFilter = Boolean(props.keyword || props.categoryId || props.sort !== "newest");

  const categoryOptions = [
    { value: "", label: "Tất cả danh mục" },
    ...props.categories.map((c) => ({ value: String(c.id), label: c.name })),
  ];

  return (
    <div className="search-section">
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
          {props.keyword && (
            <button
              type="button"
              className="clear-input-btn"
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => props.onKeywordChange("")}
            >
              ✕
            </button>
          )}
        </div>

        <CustomSelect
          ariaLabel="Lọc theo danh mục"
          value={props.categoryId}
          options={categoryOptions}
          onChange={props.onCategoryChange}
        />

        <CustomSelect
          ariaLabel="Sắp xếp theo giá"
          value={props.sort}
          options={SORT_OPTIONS}
          onChange={(val) => props.onSortChange(val as ProductSort)}
        />

        {hasActiveFilter && (
          <button type="button" className="reset-filter-btn" onClick={props.onReset}>
            Xóa bộ lọc
          </button>
        )}
      </div>

      {props.categories.length > 0 && (
        <div className="category-chips" role="tablist" aria-label="Danh mục sản phẩm">
          <button
            type="button"
            className={props.categoryId === "" ? "chip active" : "chip"}
            onClick={() => props.onCategoryChange("")}
          >
            Tất cả
          </button>
          {props.categories.map((c) => (
            <button
              type="button"
              key={c.id}
              className={props.categoryId === String(c.id) ? "chip active" : "chip"}
              onClick={() => props.onCategoryChange(String(c.id))}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
