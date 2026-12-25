"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardCheck,
  ExternalLink,
  FolderTree,
  Headphones,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageSearch,
  Settings,
  ShieldAlert,
  Store,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { getDisplayName } from "@/lib/utils";
import { NotificationsBell } from "@/components/shared/notifications-bell";
import { Button } from "@/components/ui/button";

const STOREFRONT_URL =
  process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/categories", label: "Categories", icon: FolderTree },
  { href: "/products", label: "Product Requests", icon: PackageSearch },
  { href: "/banners", label: "Banner Ads", icon: ImagePlus },
  { href: "/sellers", label: "Seller Profiles", icon: Store },
  { href: "/verifications", label: "Shop Verification", icon: ClipboardCheck },
  { href: "/buyers", label: "Buyer Profiles", icon: Users },
  { href: "/contact-support", label: "Contact Support", icon: Headphones },
  { href: "/settings", label: "Settings", icon: Settings },
];

const SIDEBAR_STYLE: React.CSSProperties = {
  background: "linear-gradient(180deg, #072f56 0%, #0b467e 52%, #115da6 100%)",
};

function SidebarContent({
  pathname,
  onNavigate,
  onLogout,
  onCloseMobile,
}: {
  pathname: string;
  onNavigate: () => void;
  onLogout: () => void;
  onCloseMobile?: () => void;
}) {
  return (
    <div className="flex flex-col h-full text-white">
      <div className="h-16 px-5 border-b border-white/15 flex items-center justify-between shrink-0">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-lg bg-white text-[#0b467e] font-black text-lg flex items-center justify-center shadow-sm">
            O
          </span>
          <span className="text-xl font-bold tracking-tight text-white">
            Ovanoa
          </span>
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="px-4 py-3 border-b border-white/10 shrink-0">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">
          Admin Menu
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-white text-[#0b467e] shadow-md font-semibold"
                  : "text-blue-100 hover:bg-white/12 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/15 shrink-0">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-200 hover:bg-red-500/20 hover:text-white cursor-pointer transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f1f5f9] flex items-center justify-center">
        <div className="h-9 w-9 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#f0f5fb] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-lg border border-blue-100">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
          <h1 className="text-xl font-bold text-gray-900">Admin Access Required</h1>
          <p className="text-sm text-gray-500">
            Please sign in with an administrator account to continue.
          </p>
          <div className="flex gap-3 justify-center">
            <a href={STOREFRONT_URL}>
              <Button variant="outline">Storefront</Button>
            </a>
            <Button onClick={() => router.push("/login")}>Admin Login</Button>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen w-full bg-[#f1f5f9]">
      {/* Desktop Sidebar: always visible >= 768px */}
      <aside
        style={SIDEBAR_STYLE}
        className="hidden md:flex md:flex-col w-[248px] shrink-0 h-screen sticky top-0 shadow-lg z-30"
      >
        <SidebarContent
          pathname={pathname}
          onNavigate={() => setMobileOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            style={SIDEBAR_STYLE}
            className="relative w-[260px] max-w-[85vw] h-full shadow-2xl z-10"
          >
            <SidebarContent
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 w-full">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-700"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-sm font-bold text-slate-900 leading-tight">
                Admin Control Panel
              </p>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Ovanoa Marketplace Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <NotificationsBell />
            <a
              href={STOREFRONT_URL}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Storefront
            </a>
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold shrink-0">
                {getDisplayName(user).charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline text-sm font-medium text-slate-700">
                {getDisplayName(user)}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full p-4 sm:p-5 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
