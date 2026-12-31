export type UserRole = "user" | "operator" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image: string;
  role: UserRole;
  phone: string;
  district: string;
  address: string;
  farmName: string;
  isVerified: boolean;
  createdAt?: string | null;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

export function dashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "operator":
      return "/dashboard/operator";
    case "admin":
      return "/dashboard/admin";
    default:
      return "/dashboard/user";
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KH";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}
