import type { Product } from "../data/products";

// Buổi 4: đọc file JSON tĩnh trong thư mục public (đóng vai "API giả").
// Buổi 7 sẽ đổi sang gọi API thật của back-end.
const DATA_URL = "/data/products.json";

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(DATA_URL);
  if (!res.ok) {
    throw new Error(`Không tải được danh sách sản phẩm (mã lỗi ${res.status})`);
  }
  return res.json();
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const products = await getProducts();
  return products.find((p) => p.id === id);
}
