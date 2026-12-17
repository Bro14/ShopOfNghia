import { api } from "./api";
import type { User, UserRole } from "../types/auth";

export async function getUsers(): Promise<User[]> {
  const res = await api.get<User[]>("/users");
  return res.data;
}

export async function updateUserRole(id: number, role: UserRole): Promise<User> {
  const res = await api.patch<User>(`/users/${id}/role`, { role });
  return res.data;
}

export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/users/${id}`);
}
