import ProductCard from "./ProductCard";
import type { Product } from "../data/products";

type Props = {
  title: string;
  items: Product[];
};

export default function ProductList({ title, items }: Props) {
  return (
    <section className="container">
      <div className="section-head">
        <h2 className="section-title">{title}</h2>
        <span className="section-count">{items.length} sản phẩm</span>
      </div>
      {items.length === 0 ? (
        <p className="empty-state">Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.</p>
      ) : (
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
