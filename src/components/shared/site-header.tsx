"use client";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/constants/site";
import { useAuth } from "@/components/providers/auth-provider";
import {
  ROLE_LABELS,
  dashboardPathForRole,
} from "@/lib/auth/types";
import { HARVEST_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { Logo } from "./logo";
import { UserAvatar } from "./user-avatar";

/** Sticky session-aware header with active route highlighting and mobile sheet. */
export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const solid = scrolled || open;
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setOpen(false);
    toast.success("Logged out successfully");
    router.push("/login");
  };

  return (
    <header
      className={cn(
        "market-header fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300",
        solid
          ? "border-b border-brand-line/80 bg-brand-cream/90 shadow-[0_12px_32px_-26px_rgba(22,61,40,0.55)] backdrop-blur-xl"
          : "border-b border-transparent bg-brand-cream",
      )}
    >
      <Container className="flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {SITE_CONFIG.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-full px-3.5 py-2 text-sm font-medium transition-colors xl:px-4",
                isActive(item.href)
                  ? "bg-brand-leaf-soft text-brand-forest-deep"
                  : "text-brand-forest hover:bg-brand-leaf-soft/70 hover:text-brand-forest",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {!loading && !user && (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost" size="sm" className="rounded-full px-4">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild size="sm" className="rounded-full px-4">
                <Link href="/register">Register <ArrowUpRight aria-hidden /></Link>
              </Button>
            </div>
          )}

          {user && (
            <div className="relative hidden sm:block" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Open account menu"
                className="flex cursor-pointer items-center gap-2 rounded-full border border-brand-line-strong bg-white/80 py-1 pr-2.5 pl-1 transition-colors hover:border-brand-leaf/50"
              >
                <UserAvatar name={user.name} image={user.image} size="sm" />
                <span className="max-w-[7.5rem] truncate text-sm font-semibold text-brand-forest">
                  {user.name}
                </span>
                <ChevronDown
                  className={cn("size-4 text-brand-muted transition-transform", menuOpen && "rotate-180")}
                  aria-hidden
                />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: HARVEST_EASE }}
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-brand-line bg-white p-2 shadow-lift"
                  >
                    <div className="rounded-xl bg-brand-cream/70 px-3 py-3">
                      <p className="truncate text-sm font-semibold text-brand-forest">{user.name}</p>
                      <p className="truncate text-xs text-brand-muted">{user.email}</p>
                      <Badge variant="leaf" className="mt-2">
                        {ROLE_LABELS[user.role]}
                      </Badge>
                    </div>
                    <div className="mt-1.5 flex flex-col">
                      <Link
                        href={dashboardPathForRole(user.role)}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-brand-forest transition-colors hover:bg-brand-leaf-soft/70"
                      >
                        <LayoutDashboard className="size-4" aria-hidden />
                        Dashboard
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-brand-clay transition-colors hover:bg-brand-clay/10"
                      >
                        <LogOut className="size-4" aria-hidden />
                        Logout
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-brand-line-strong bg-white/80 text-brand-forest transition-colors hover:bg-brand-leaf-soft/70 lg:hidden"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: HARVEST_EASE }}
            className="overflow-hidden border-t border-brand-line/70 bg-brand-cream/95 backdrop-blur-xl lg:hidden"
          >
            <Container className="flex flex-col gap-1 py-5">
              {SITE_CONFIG.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-[0.95rem] font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-brand-leaf-soft text-brand-forest-deep"
                      : "text-brand-forest hover:bg-brand-leaf-soft/70",
                  )}
                >
                  {item.label}
                </Link>
              ))}

              {user ? (
                <div className="mt-3 rounded-2xl border border-brand-line bg-white p-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={user.name} image={user.image} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-brand-forest">{user.name}</p>
                      <Badge variant="leaf" className="mt-1">
                        {ROLE_LABELS[user.role]}
                      </Badge>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-col gap-2">
                    <Button asChild className="w-full rounded-full">
                      <Link
                        href={dashboardPathForRole(user.role)}
                        onClick={() => setOpen(false)}
                      >
                        <LayoutDashboard aria-hidden />
                        Go to Dashboard
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full rounded-full text-brand-clay"
                      onClick={handleLogout}
                    >
                      <LogOut aria-hidden />
                      Logout
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-2">
                  <Button asChild variant="outline" className="w-full rounded-full">
                    <Link href="/login" onClick={() => setOpen(false)}>
                      Login
                    </Link>
                  </Button>
                  <Button asChild className="w-full rounded-full">
                    <Link href="/register" onClick={() => setOpen(false)}>
                      Register
                    </Link>
                  </Button>
                </div>
              )}
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
