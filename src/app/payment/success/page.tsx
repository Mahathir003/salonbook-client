"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import api from "@/lib/api";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [verifying, setVerifying] = useState(Boolean(sessionId));

  useEffect(() => {
    const confirmPayment = async () => {
      if (!sessionId) {
        setVerifying(false);
        return;
      }
      try {
        await api.get(
          `/payments/verify?session_id=${encodeURIComponent(sessionId)}`,
        );
      } catch {
        // Webhook may have already marked it paid
      } finally {
        setVerifying(false);
      }
    };

    confirmPayment();
  }, [sessionId]);

  return (
    <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200/80 shadow-sm p-8 text-center">
      {verifying ? (
        <div className="py-8 space-y-3 text-stone-600">
          <Loader2 className="w-10 h-10 animate-spin text-amber-600 mx-auto" />
          <p className="text-sm font-medium">Confirming your payment...</p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-stone-900">
              Payment Successful!
            </h1>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed">
              Thank you for your payment. Your salon appointment is now marked
              as paid and confirmed.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 transition"
          >
            Go to My Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <Suspense
          fallback={
            <div className="flex items-center gap-2 text-stone-500 text-sm">
              <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
              Loading...
            </div>
          }
        >
          <PaymentSuccessContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
