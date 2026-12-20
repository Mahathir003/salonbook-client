"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  CalendarCheck,
  CreditCard,
  Scissors,
  ArrowRight,
  Loader2,
  Tag,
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
        setServices(active);
      } catch (err) {
        console.error("Failed to load featured services:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const service of services) {
      counts.set(service.category, (counts.get(service.category) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [services]);

  const featuredServices = services.slice(0, 6);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-stone-900 text-white">
          <Image
            src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1600&q=80"
            alt="SalonBook luxury salon interior"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-900/75 to-stone-900/40" />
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
              <p className="text-stone-200 text-base sm:text-lg leading-relaxed max-w-xl">
                Discover curated hair treatments, facials, makeup, and spa
                rituals. Request your preferred time slot online and pay
                securely once confirmed.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 text-stone-950 font-semibold text-sm hover:bg-amber-400 transition"
                >
                  Explore Salon Services
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-stone-400/70 bg-stone-950/30 backdrop-blur-xs text-white font-medium text-sm hover:bg-white/15 transition"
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
            ) : featuredServices.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-stone-600 text-sm">
                No active services found right now. Please check back soon.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredServices.map((service) => (
                  <ServiceCard key={service._id} service={service} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Dynamic Section 2: Salon Service Categories */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-serif text-3xl font-bold text-stone-900">
                Explore by Category
              </h2>
              <p className="text-stone-600 mt-1 text-sm sm:text-base">
                Jump straight to the treatment category you&apos;re looking for.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-stone-900 transition"
            >
              All Categories
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-stone-500 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
              <span className="text-sm">Loading categories...</span>
            </div>
          ) : categories.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-stone-600 text-sm">
              Categories will appear once services are available.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  href={`/services?category=${encodeURIComponent(cat.name)}`}
                  className="group bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm hover:border-amber-400 hover:shadow-md transition flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 group-hover:bg-stone-900 group-hover:text-amber-400 transition">
                      <Tag className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-serif font-semibold text-stone-900 truncate group-hover:text-amber-700 transition">
                        {cat.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        {cat.count} {cat.count === 1 ? "service" : "services"}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-amber-700 group-hover:translate-x-0.5 transition shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
