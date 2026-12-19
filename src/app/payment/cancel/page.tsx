"use client";

import Link from "next/link";
import { XCircle, ArrowLeft, Scissors } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200/80 shadow-sm p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <XCircle className="w-8 h-8" />
          </div>

          <div>
            <h1 className="font-serif text-2xl font-bold text-stone-900">
              Payment Cancelled
            </h1>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed">
              No charges were made. Your appointment is still saved on your
              dashboard, and you can complete the payment whenever you&apos;re
              ready.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to My Dashboard
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 transition"
            >
              <Scissors className="w-4 h-4" />
              Browse Services
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
