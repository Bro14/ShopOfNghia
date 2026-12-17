import type { Product } from "../data/products";

export type Category = {
  id: number;
  name: string;
};

export type ProductSort = "newest" | "price_asc" | "price_desc";

export type ProductQuery = {
  keyword?: string;
  categoryId?: number;
  featured?: boolean;
  sort?: ProductSort;
  page?: number;
  limit?: number;
};

export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
};

export type OrderInput = {
  customerName: string;
  phone: string;
  address: string;
  items: { productId: number; quantity: number }[];
};

export type Order = {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  total: number;
  status: string;
  createdAt: string;
  items: { productId: number; name: string; quantity: number; unitPrice: number }[];
};

export type ReviewItem = {
  id: number;
  productId: number;
  userId: number;
  fullName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type ProductReviewsResponse = {
  summary: {
    avgRating: number;
    count: number;
  };
  canReview: boolean;
  myReview: ReviewItem | null;
  items: ReviewItem[];
};

export type ReviewInput = {
  rating: number;
  comment: string;
};
