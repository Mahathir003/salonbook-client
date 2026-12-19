"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  CalendarCheck,
  CreditCard,
  Scissors,
  ArrowRight,
  Loader2,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ServiceCard from "@/components/ServiceCard";
import api from "@/lib/api";
import type { Service } from "@/types";

export default function HomePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get<{ services: Service[] }>("/services");
        const active = (data.services || []).filter(
          (s) => s.status === "active",
        );
        setServices(active.slice(0, 6));
      } catch (err) {
        console.error("Failed to load featured services:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-stone-900 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(217,119,6,0.22),_transparent_50%)]" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative">
            <div className="max-w-2xl space-y-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30">
                <Sparkles className="w-3.5 h-3.5" />
                Modern Salon &amp; Spa Experience
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight">
                Reserve Your Time,{" "}
                <span className="text-amber-400">Effortlessly.</span>
              </h1>
              <p className="text-stone-300 text-base sm:text-lg leading-relaxed max-w-xl">
                Discover curated hair treatments, facials, makeup, and spa
                rituals. Request your preferred time slot online and pay
                securely once confirmed.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 text-stone-950 font-semibold text-sm hover:bg-amber-400 transition"
                >
                  Browse Services
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-stone-600 text-white font-medium text-sm hover:bg-white/10 transition"
                >
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="font-serif text-3xl font-bold text-stone-900">
              How It Works
            </h2>
            <p className="text-stone-600 mt-2 text-sm sm:text-base">
              Book your next salon visit in three simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                <Scissors className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-semibold text-stone-900 mb-1.5">
                1. Choose a Service
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Explore hair, skincare, makeup, and wellness treatments with
                transparent pricing and durations.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-semibold text-stone-900 mb-1.5">
                2. Request a Slot
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Pick a date and time that works for you. Our team confirms your
                booking promptly.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-semibold text-stone-900 mb-1.5">
                3. Pay Securely
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Complete payment easily online through Stripe Checkout right
                from your dashboard.
              </p>
            </div>
          </div>
        </section>

        {/* Featured Services */}
        <section className="bg-stone-100/70 border-y border-stone-200/80 py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-serif text-3xl font-bold text-stone-900">
                  Featured Services
                </h2>
                <p className="text-stone-600 mt-1 text-sm sm:text-base">
                  Popular treatments curated by our stylists and specialists.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-stone-900 transition"
              >
                View All Services
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16 text-stone-500 gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
                <span className="text-sm">Loading services...</span>
              </div>
            ) : services.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-stone-600 text-sm">
                No active services found right now. Please check back soon.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((service) => (
                  <ServiceCard key={service._id} service={service} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
