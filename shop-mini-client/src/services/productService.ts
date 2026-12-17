import { api } from "./api";
import type { Product } from "../data/products";
import type { Category, ProductPage, ProductQuery } from "../types/api";

export type ProductInput = {
  name: string;
  price: number;
  stock: number;
  categoryId: number;
  image: string;
  description: string;
  isFeatured: boolean;
};

export async function getProducts(query: ProductQuery = {}): Promise<ProductPage> {
  const res = await api.get<ProductPage>("/products", { params: query });
  return res.data;
}

export async function getProductById(id: number): Promise<Product> {
  const res = await api.get<Product>(`/products/${id}`);
  return res.data;
}

export async function getCategories(): Promise<Category[]> {
  const res = await api.get<Category[]>("/categories");
  return res.data;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const res = await api.post<Product>("/products", input);
  return res.data;
}

export async function updateProduct(id: number, input: ProductInput): Promise<Product> {
  const res = await api.put<Product>(`/products/${id}`, input);
  return res.data;
}

export async function deleteProduct(id: number): Promise<void> {
  await api.delete(`/products/${id}`);
}

export async function uploadProductImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Không đọc được file ảnh"));
    reader.readAsDataURL(file);
  });

  const res = await api.post<{ url: string }>("/upload", {
    filename: file.name,
    dataUrl,
  });
  return res.data.url;
}
