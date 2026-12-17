import { api } from "./api";
import type { ProductReviewsResponse, ReviewInput } from "../types/api";

export async function getProductReviews(productId: number): Promise<ProductReviewsResponse> {
  const res = await api.get<ProductReviewsResponse>(`/products/${productId}/reviews`);
  return res.data;
}

export async function submitProductReview(
  productId: number,
  input: ReviewInput
): Promise<ProductReviewsResponse> {
  const res = await api.post<ProductReviewsResponse>(`/products/${productId}/reviews`, input);
  return res.data;
}
