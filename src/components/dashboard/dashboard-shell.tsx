"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Clapperboard,
  Coins,
  FolderHeart,
  Heart,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutTemplate,
  Layers,
  LogOut,
  Megaphone,
  Menu,
  Package,
  Settings,
  Share2,
  Shield,
  Wand2,
  X,
} from "lucide-react";
import { cn, formatCredits } from "@/lib/utils";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";

interface DashboardShellProps {
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    role: "USER" | "ADMIN";
  };
  creditBalance: number;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/image-generator", label: "AI Image Generator", icon: ImageIcon },
  { href: "/dashboard/video-generator", label: "AI Video Generator", icon: Clapperboard },
  { href: "/dashboard/poster-maker", label: "AI Poster Maker", icon: Layers },
  { href: "/dashboard/ad-creator", label: "AI Ad Creator", icon: Megaphone },
  { href: "/dashboard/social-studio", label: "Social Media Studio", icon: Share2 },
  { href: "/dashboard/product-studio", label: "Product Marketing Studio", icon: Package },
  { href: "/dashboard/prompt-enhancer", label: "AI Prompt Enhancer", icon: Wand2 },
  { href: "/dashboard/creations", label: "My Creations", icon: FolderHeart },
  { href: "/dashboard/favorites", label: "Favorites", icon: Heart },
  { href: "/dashboard/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/dashboard/billing", label: "Credits & Billing", icon: Coins },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  user,
  creditBalance,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
        <BrandLogo href="/dashboard" />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-white/10 lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Studio navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-gradient-to-r from-indigo-500/20 via-purple-500/15 to-cyan-500/15 text-white border border-indigo-400/30 shadow-sm"
                  : "text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "text-cyan-400" : "text-[var(--text-muted)]"
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        {user.role === "ADMIN" && (
          <div className="pt-3 mt-3 border-t border-[var(--border-subtle)]">
            <Link
              href="/dashboard/admin"
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                pathname.startsWith("/dashboard/admin")
                  ? "bg-pink-500/20 text-pink-200 border border-pink-400/30"
                  : "text-pink-300/80 hover:bg-pink-500/10 hover:text-pink-200"
              )}
            >
              <Shield className="h-4 w-4 shrink-0" />
              <span>Admin Panel</span>
            </Link>
          </div>
        )}
      </nav>

      <div className="border-t border-[var(--border-subtle)] p-4 space-y-3">
        <Link
          href="/dashboard/billing"
          className="flex items-center justify-between rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2.5 text-xs hover:bg-cyan-500/15 transition-colors"
        >
          <span className="inline-flex items-center gap-2 font-medium text-cyan-200">
            <Coins className="h-4 w-4 text-cyan-400" />
            Credits
          </span>
          <span className="font-mono font-bold text-white">
            {formatCredits(creditBalance)}
          </span>
        </Link>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-elevated)] px-3 py-2.5 border border-[var(--border-subtle)]">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
              {user.name || "Creator"}
            </p>
            <p className="truncate text-[11px] text-[var(--text-muted)]">
              {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-white/10 hover:text-rose-400 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 backdrop-blur-xl lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)]">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:bg-white/5 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <Badge variant="default">Studio Workspace</Badge>
              {user.role === "ADMIN" && <Badge variant="magenta">Admin</Badge>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/billing"
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300"
            >
              <Coins className="h-3.5 w-3.5" />
              <span>{formatCredits(creditBalance)} credits</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 studio-mesh-bg">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
