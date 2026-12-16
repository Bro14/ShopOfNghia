import ProductCard from "./ProductCard";
import type { Product } from "../data/products";

type Props = {
  title: string;
  items: Product[];
  onQuickView?: (product: Product) => void;
};

export default function ProductList({ title, items, onQuickView }: Props) {
  return (
    <section className="catalog-section">
      <div className="section-head">
        <h2 className="section-title">{title}</h2>
        <span className="section-count">{items.length} sản phẩm</span>
      </div>
      {items.length === 0 ? (
        <div className="empty-state">
          <p>Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.</p>
        </div>
      ) : (
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} onQuickView={onQuickView} />
          ))}
        </div>
      )}
    </section>
  );
}
