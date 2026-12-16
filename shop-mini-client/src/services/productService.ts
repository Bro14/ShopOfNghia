import { api } from "./api";
import type { Product } from "../data/products";
import type { Category, ProductPage, ProductQuery } from "../types/api";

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
