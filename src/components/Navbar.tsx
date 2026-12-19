"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Scissors, Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    setMobileOpen(false);
    router.push("/");
  };

  const dashboardHref =
    user?.role === "admin" ? "/admin/dashboard" : "/dashboard";

  const isActive = (href: string) =>
    pathname === href
      ? "text-amber-700 font-semibold"
      : "text-stone-700 hover:text-amber-700";

  return (
    <header className="sticky top-0 z-50 bg-[#FAF8F6]/90 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 text-stone-900 font-serif text-xl font-bold tracking-tight"
        >
          <span className="p-1.5 rounded-lg bg-stone-900 text-amber-400">
            <Scissors className="w-4 h-4" />
          </span>
          <span>SalonBook</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7 text-sm">
          <Link href="/" className={`transition ${isActive("/")}`}>
            Home
          </Link>
          <Link
            href="/services"
            className={`transition ${isActive("/services")}`}
          >
            Services
          </Link>

          {!loading && user && (
            <Link
              href={dashboardHref}
              className={`flex items-center gap-1.5 transition ${isActive(
                dashboardHref,
              )}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              {user.role === "admin" ? "Admin Panel" : "Dashboard"}
            </Link>
          )}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-3">
          {loading ? (
            <div className="w-24 h-9 rounded-full bg-stone-200 animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <div className="text-right leading-tight">
                <p className="text-sm font-medium text-stone-900">
                  {user.name}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-amber-700 font-medium">
                  {user.role}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border border-stone-300 text-stone-700 hover:bg-stone-900 hover:text-white hover:border-stone-900 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-full text-sm font-medium text-stone-700 hover:text-stone-900 transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-5 py-2 rounded-full text-sm font-medium bg-stone-900 text-white hover:bg-amber-700 transition"
              >
                Book Now
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-200/70 transition"
          aria-label="Toggle menu"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-[#FAF8F6] px-4 py-4 space-y-3 text-sm">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block py-1.5 text-stone-800 font-medium"
          >
            Home
          </Link>
          <Link
            href="/services"
            onClick={() => setMobileOpen(false)}
            className="block py-1.5 text-stone-800 font-medium"
          >
            Services
          </Link>

          {!loading && user ? (
            <>
              <Link
                href={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-amber-700 font-medium"
              >
                {user.role === "admin" ? "Admin Panel" : "Dashboard"}
              </Link>
              <div className="pt-2 border-t border-stone-200 flex items-center justify-between">
                <div>
                  <p className="font-medium text-stone-900">{user.name}</p>
                  <p className="text-xs uppercase text-stone-500">
                    {user.role}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-1.5 rounded-full text-xs font-medium border border-stone-300 text-stone-700"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="pt-2 border-t border-stone-200 flex gap-3">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-full border border-stone-300 text-stone-800 font-medium"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-full bg-stone-900 text-white font-medium"
              >
                Book Now
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
