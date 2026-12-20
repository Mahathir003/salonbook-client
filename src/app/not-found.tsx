import Link from "next/link";
import { Scissors, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200/80 shadow-sm p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-stone-900 text-amber-400 flex items-center justify-center mx-auto">
            <Scissors className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
              Error 404
            </p>
            <h1 className="font-serif text-3xl font-bold text-stone-900 mt-1">
              Page Not Found
            </h1>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed">
              The page you&apos;re looking for doesn&apos;t exist or may have
              been moved.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Home
            </Link>
            <Link
              href="/services"
              className="flex-1 inline-flex items-center justify-center py-2.5 px-5 rounded-full border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 transition"
            >
              Browse Services
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
