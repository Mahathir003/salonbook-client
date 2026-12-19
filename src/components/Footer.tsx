import Link from "next/link";
import { Scissors, MapPin, Phone, Clock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Brand */}
        <div className="space-y-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-white font-serif text-xl font-bold tracking-tight"
          >
            <span className="p-1.5 rounded-lg bg-amber-500 text-stone-900">
              <Scissors className="w-4 h-4" />
            </span>
            <span>SalonBook</span>
          </Link>
          <p className="text-sm text-stone-400 leading-relaxed max-w-xs">
            Curated hair, skincare, makeup, and spa services with effortless
            online appointment booking and secure payments.
          </p>
        </div>

        {/* Quick Links */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm text-stone-400">
            <li>
              <Link href="/" className="hover:text-amber-400 transition">
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/services"
                className="hover:text-amber-400 transition"
              >
                Browse Services
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-amber-400 transition">
                Customer Login
              </Link>
            </li>
            <li>
              <Link
                href="/register"
                className="hover:text-amber-400 transition"
              >
                Create Account
              </Link>
            </li>
          </ul>
        </div>

        {/* Info */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Visit &amp; Hours
          </h3>
          <ul className="space-y-2.5 text-sm text-stone-400">
            <li className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
              <span>123 Studio Avenue, Dhanmondi, Dhaka</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>+880 1700-000000</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Daily: 10:00 AM – 8:00 PM</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} SalonBook. All rights reserved.
      </div>
    </footer>
  );
}
