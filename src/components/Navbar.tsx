"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Scissors,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    setMobileOpen(false);
    setDropdownOpen(false);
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
            Browse Services
          </Link>

          {!loading && user && (
            <Link
              href={dashboardHref}
              className={`flex items-center gap-1.5 transition ${isActive(
                dashboardHref,
              )}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              {user.role === "admin" ? "Admin Dashboard" : "Dashboard"}
            </Link>
          )}
        </nav>

        {/* Desktop Auth Actions / Profile Dropdown */}
        <div className="hidden md:flex items-center gap-3">
          {loading ? (
            <div className="w-24 h-9 rounded-full bg-stone-200 animate-pulse" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-stone-200 bg-white hover:border-amber-400 transition cursor-pointer"
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name}
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-full object-cover"
                    unoptimized
                  />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-stone-900 text-amber-400 flex items-center justify-center text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="text-sm font-medium text-stone-900 max-w-[120px] truncate">
                  {user.name}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-stone-500 transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-stone-200 shadow-lg py-2 z-50"
                >
                  <div className="px-4 py-2.5 border-b border-stone-100">
                    <p className="text-sm font-semibold text-stone-900 truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-stone-500 truncate">
                      {user.email}
                    </p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
                      {user.isDemo ? "Demo Customer" : user.role}
                    </span>
                  </div>
                  <Link
                    href={dashboardHref}
                    role="menuitem"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-stone-700 hover:bg-stone-50 hover:text-amber-700 transition"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-full text-sm font-medium text-stone-700 hover:text-stone-900 transition"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-5 py-2 rounded-full text-sm font-medium bg-stone-900 text-white hover:bg-amber-700 transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-200/70 transition cursor-pointer"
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
            Browse Services
          </Link>

          {!loading && user ? (
            <>
              <Link
                href={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-amber-700 font-medium"
              >
                {user.role === "admin" ? "Admin Dashboard" : "Dashboard"}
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
                  className="px-4 py-1.5 rounded-full text-xs font-medium border border-rose-200 text-rose-600 cursor-pointer"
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
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-full bg-stone-900 text-white font-medium"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
