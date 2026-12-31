"use client";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Receipt,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Sprout,
  User,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ROLE_LABELS,
  dashboardPathForRole,
  type UserRole,
} from "@/lib/auth/types";
import { cn } from "@/lib/utils";

interface MenuItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const MENUS: Record<UserRole, MenuItem[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "Payment History", href: "/dashboard/user/payments", icon: Wallet },
    { label: "AI Assistant", href: "/ai-assistant", icon: Sparkles },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Add Batch", href: "/dashboard/operator/add-batch", icon: Plus },
    { label: "My Batches", href: "/dashboard/operator/my-batches", icon: Package },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Batches", href: "/dashboard/admin/batches", icon: Layers },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
  ],
};

function requiredRoleForPath(pathname: string): UserRole | null {
  if (pathname.startsWith("/dashboard/user")) return "user";
  if (pathname.startsWith("/dashboard/operator")) return "operator";
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  return null;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const requiredRole = requiredRoleForPath(pathname);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (pathname === "/dashboard") {
      router.replace(dashboardPathForRole(user.role));
      return;
    }
    if (requiredRole && user.role !== requiredRole) {
      router.replace(dashboardPathForRole(user.role));
    }
  }, [loading, user, pathname, requiredRole, router]);

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    router.replace("/login");
  };

  if (loading || !user || (requiredRole && user.role !== requiredRole)) {
    return (
      <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center p-8">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </div>
    );
  }

  const menu = MENUS[user.role];
  const isActive = (href: string) =>
    href === `/dashboard/${user.role}` ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const addBatchBlocked =
    user.role === "operator" &&
    pathname.startsWith("/dashboard/operator/add-batch") &&
    !user.isVerified;

  const sidebarContent = (
    <div className="dashboard-rail flex h-full flex-col">
      <div className="flex h-[4.5rem] items-center justify-between border-b border-brand-line px-4">
        <Link href="/" className="flex items-center gap-2 text-brand-forest" aria-label="KrishiHaat home">
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand-forest text-brand-gold">
            <Sprout className="size-5" aria-hidden />
          </span>
          {!collapsed && (
            <span className="font-display text-xl font-semibold tracking-tight">KrishiHaat</span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden cursor-pointer rounded-lg border border-brand-line p-1.5 text-brand-muted transition-colors hover:bg-brand-leaf-soft/60 hover:text-brand-forest lg:inline-flex"
        >
          {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close dashboard menu"
          className="inline-flex cursor-pointer rounded-lg border border-brand-line p-1.5 text-brand-forest lg:hidden"
        >
          <X className="size-4" />
        </button>
      </div>

      <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto p-3">
        {menu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            aria-current={isActive(item.href) ? "page" : undefined}
            title={collapsed ? item.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive(item.href)
                ? "bg-brand-forest text-brand-paper shadow-soft"
                : "text-brand-forest/80 hover:bg-brand-leaf-soft/70 hover:text-brand-forest",
              collapsed && "justify-center px-2",
            )}
          >
            <item.icon className="size-[1.1rem] shrink-0" aria-hidden />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        ))}

        <div className="my-3 h-px bg-brand-line" aria-hidden />

        <Link
          href="/dashboard/profile"
          onClick={() => setMobileOpen(false)}
          aria-current={pathname === "/dashboard/profile" ? "page" : undefined}
          title={collapsed ? "Profile" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
            pathname === "/dashboard/profile"
              ? "bg-brand-forest text-brand-paper shadow-soft"
              : "text-brand-forest/80 hover:bg-brand-leaf-soft/70 hover:text-brand-forest",
            collapsed && "justify-center px-2",
          )}
        >
          <User className="size-[1.1rem] shrink-0" aria-hidden />
          {!collapsed && <span>Profile</span>}
        </Link>

        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          title={collapsed ? "Back to Home" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-brand-forest/80 transition-colors hover:bg-brand-leaf-soft/70 hover:text-brand-forest",
            collapsed && "justify-center px-2",
          )}
        >
          <Home className="size-[1.1rem] shrink-0" aria-hidden />
          {!collapsed && <span>Back to Home</span>}
        </Link>
      </nav>

      {!collapsed && (
        <div className="border-t border-brand-line p-3">
          <div className="workspace-note rounded-2xl p-4">
            <p className="text-xs font-semibold text-brand-forest">{ROLE_LABELS[user.role]} workspace</p>
            <p className="mt-1 text-xs leading-relaxed text-brand-muted">
              {user.role === "user" && "Track your pre-orders and payments."}
              {user.role === "operator" && "Manage your harvest batches and buyers."}
              {user.role === "admin" && "Oversee crops, users, batches and revenue."}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  const sidebarWidth = collapsed ? "lg:w-[5.25rem]" : "lg:w-[16.5rem]";

  return (
    <div className="farm-workspace flex min-h-screen w-full bg-brand-cream">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-brand-line bg-white transition-[width] duration-200 lg:block",
          sidebarWidth,
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu overlay"
            className="absolute inset-0 bg-brand-forest-deep/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[17rem] max-w-[85vw] border-r border-brand-line bg-white shadow-lift">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[4.5rem] items-center justify-between gap-3 border-b border-brand-line bg-brand-cream/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-brand-line-strong bg-white text-brand-forest lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold text-brand-forest">
                {ROLE_LABELS[user.role]} Dashboard
              </p>
              <p className="hidden text-xs text-brand-muted sm:block">
                {user.role === "operator" && !user.isVerified
                  ? "Awaiting admin verification"
                  : `Signed in as ${user.email}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full border border-brand-line-strong bg-white px-3 py-1.5 text-xs font-semibold text-brand-forest transition-colors hover:border-brand-leaf/50 sm:inline-flex"
            >
              <Home className="size-3.5" aria-hidden />
              Home
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-brand-line-strong bg-white py-1 pr-3 pl-1">
              <UserAvatar name={user.name} image={user.image} size="sm" />
              <div className="hidden leading-tight sm:block">
                <p className="max-w-[9rem] truncate text-xs font-semibold text-brand-forest">{user.name}</p>
                <p className="text-[0.65rem] text-brand-muted">{ROLE_LABELS[user.role]}</p>
              </div>
              <Badge variant="leaf" className="ml-1 hidden md:inline-flex">
                {ROLE_LABELS[user.role]}
              </Badge>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="rounded-full"
            >
              <LogOut aria-hidden />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </header>

        <div className="workspace-body flex-1 p-4 sm:p-6 lg:p-8">
          {addBatchBlocked ? (
            <div className="mx-auto max-w-2xl rounded-[1.75rem] border border-brand-gold/60 bg-brand-gold-soft/60 p-6 shadow-soft sm:p-8">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-forest text-brand-gold">
                  <ShieldAlert className="size-5" aria-hidden />
                </span>
                <div>
                  <h1 className="font-display text-2xl font-semibold text-brand-forest">
                    Add Batch is locked
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-brand-forest/80">
                    Your account is waiting for admin verification. You can create batches after you
                    are verified.
                  </p>
                  <Button asChild variant="outline" className="mt-5 rounded-full">
                    <Link href="/dashboard/operator">Back to Overview</Link>
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}
