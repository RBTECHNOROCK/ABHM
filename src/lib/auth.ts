
import { api } from "@/lib/api";

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "MEMBER";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface AuthResponse {
  success: boolean;
  data: SessionUser;
  message?: string;
}

// Check admin permissions
export function isAdmin(user: SessionUser | null): boolean {
  return (
    user?.role === "SUPER_ADMIN" ||
    user?.role === "ADMIN"
  );
}

// Get current authenticated user
export async function getCurrentUser(): Promise<SessionUser> {
  const response = await api.get<AuthResponse>("/auth/me");

  if (!response.success || !response.data) {
    throw new Error("Authentication required");
  }

  return response.data;
}

// Admin login
export async function loginAdmin(
  email: string,
  password: string
): Promise<SessionUser> {
  const response = await api.post<AuthResponse>("/auth/login", {
    email,
    password,
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || "Login failed");
  }

  if (!isAdmin(response.data)) {
    await logout();
    throw new Error("You do not have administrator access.");
  }

  return response.data;
}

// Compatibility alias
export const login = loginAdmin;

// Logout
export async function logout(): Promise<void> {
  await api.post<{ success: boolean }>("/auth/logout");
}
