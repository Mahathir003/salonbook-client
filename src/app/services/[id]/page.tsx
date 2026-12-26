"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Clock,
  Calendar,
  FileText,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import type { Service } from "@/types";

const TIME_SLOTS = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:30 PM",
  "03:00 PM",
  "04:30 PM",
  "06:00 PM",
  "07:00 PM",
];

export default function ServiceDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState("");

  const todayStr = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || !params.id) return;
    let active = true;

    const fetchService = async () => {
      try {
        const { data } = await api.get<{ service: Service }>(
          `/services/${params.id}`,
        );
        if (active) setService(data.service || null);
      } catch {
        if (active) {
          toast.error("Could not load service details.");
          setService(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchService();
    return () => {
      active = false;
    };
  }, [user, params.id]);

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please sign in to book an appointment.");
      router.push("/login");
      return;
    }

    if (user.role === "admin") {
      toast.error("Admin accounts cannot book customer appointments.");
      return;
    }

    if (!date || !timeSlot) {
      toast.error("Please select both a date and a time slot.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/appointments", {
        serviceId: service?._id,
        appointmentDate: date,
        timeSlot,
        message: notes.trim() || undefined,
      });

      toast.success("Appointment requested! Redirecting to your dashboard...");
      router.push("/dashboard");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to book appointment. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Services
        </Link>

        {authLoading || !user || loading ? (
          <div className="flex items-center justify-center py-24 text-stone-500 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
            <span className="text-sm">
              {authLoading || !user
                ? "Checking access..."
                : "Loading service details..."}
            </span>
          </div>
        ) : !service ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
            <h1 className="font-serif text-2xl font-bold text-stone-900">
              Service Not Found
            </h1>
            <p className="text-sm text-stone-500 mt-2">
              This service may have been removed or is no longer available.
            </p>
            <Link
              href="/services"
              className="inline-block mt-5 px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium hover:bg-amber-700 transition"
            >
              Browse All Services
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Service Info */}
            <div className="lg:col-span-7 space-y-6">
              <div className="relative h-72 sm:h-96 w-full rounded-2xl overflow-hidden bg-stone-200 border border-stone-200/80 shadow-sm">
                <Image
                  src={
                    service.image ||
                    "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80"
                  }
                  alt={service.serviceName}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover"
                  priority
                />
                <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full text-xs font-medium bg-white/95 text-stone-800 shadow-sm">
                  {service.category}
                </span>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <h1 className="font-serif text-3xl font-bold text-stone-900">
                    {service.serviceName}
                  </h1>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-stone-900">
                      ${service.price}
                    </p>
                    <p className="text-xs text-stone-500 inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      {service.duration} mins
                    </p>
                  </div>
                </div>

                <p className="text-stone-600 leading-relaxed text-sm sm:text-base">
                  {service.description}
                </p>

                <div className="pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-stone-600">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Confirmed promptly by our team</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Pay securely online via Stripe</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Booking Form */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 shadow-sm lg:sticky lg:top-24">
              <h2 className="font-serif text-xl font-bold text-stone-900 mb-1">
                Request an Appointment
              </h2>
              <p className="text-sm text-stone-500 mb-6">
                Pick your preferred date and time slot below.
              </p>

              <form onSubmit={handleBook} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">
                    Preferred Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      required
                      min={todayStr}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">
                    Time Slot
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const active = timeSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeSlot(slot)}
                          className={`py-2 px-3 rounded-xl text-xs font-medium border transition cursor-pointer ${
                            active
                              ? "bg-stone-900 text-white border-stone-900"
                              : "bg-stone-50 text-stone-700 border-stone-200 hover:border-amber-500"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">
                    Notes (Optional)
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any styling preferences or special requests..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition resize-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  {service.status !== "active" ? (
                    <div className="rounded-xl bg-stone-100 border border-stone-200 p-3 text-xs text-stone-600 text-center font-medium">
                      This service is currently inactive and cannot be booked.
                    </div>
                  ) : user.role === "admin" ? (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800 text-center font-medium">
                      Admin accounts cannot submit customer appointment requests.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {user.isDemo && (
                        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 text-center">
                          Demo Mode: You can submit test bookings (max 5
                          active). Payments are disabled.
                        </div>
                      )}
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 transition disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Submitting Request...
                          </>
                        ) : (
                          `Book for $${service.price}`
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
