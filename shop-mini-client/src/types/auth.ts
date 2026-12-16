export type UserRole = "customer" | "admin";

export type User = {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt?: string;
};

export type AuthResponse = {
  user: User;
  token: string;
};
