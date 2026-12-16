import axios from "axios";

// Một instance axios dùng chung: địa chỉ API đọc từ file .env
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

// Lấy câu thông báo lỗi dễ hiểu từ lỗi axios
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    // Lỗi kiểm tra dữ liệu từ back-end: { message, errors: [{ field, message }] }
    if (data?.errors?.length) return data.errors.map((e: { message: string }) => e.message).join("; ");
    if (data?.message) return data.message;
    if (err.code === "ERR_NETWORK") return "Không kết nối được máy chủ. Back-end đã chạy chưa?";
    return err.message;
  }
  return "Đã có lỗi xảy ra";
}
