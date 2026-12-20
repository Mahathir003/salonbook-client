"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  CreditCard,
  Loader2,
  XCircle,
  Plus,
} from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import type { Appointment, Service } from "@/types";

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    try {
      const { data } = await api.get<{ appointments: Appointment[] }>(
        "/appointments/my",
      );
      setAppointments(data.appointments || []);
    } catch {
      toast.error("Failed to load your appointments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const load = async () => {
      try {
        const { data } = await api.get<{ appointments: Appointment[] }>(
          "/appointments/my",
        );
        if (active) {
          setAppointments(data.appointments || []);
        }
      } catch {
        if (active) {
          toast.error("Failed to load your appointments.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [user]);

  const handleCancel = async (id: string) => {
    setActionId(id);
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success("Appointment cancelled.");
      await fetchAppointments();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not cancel appointment.";
      toast.error(message);
    } finally {
      setActionId(null);
    }
  };

  const handlePayNow = async (appointmentId: string) => {
    setActionId(appointmentId);
    try {
      const { data } = await api.post<{ url: string }>(
        "/payments/create-checkout-session",
        { appointmentId },
      );
      if (data?.url) {
        window.location.assign(data.url);
      } else {
        toast.error("Could not start Stripe checkout.");
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Payment initialization failed.";
      toast.error(message);
    } finally {
      setActionId(null);
    }
  };

  const stats = {
    total: appointments.length,
    pending: appointments.filter((a) => a.status === "pending").length,
    confirmed: appointments.filter((a) => a.status === "confirmed").length,
    cancelled: appointments.filter((a) => a.status === "cancelled").length,
  };

  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <div className="min-h-screen flex flex-col">
        <Navbar />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-serif text-3xl font-bold text-stone-900">
                My Dashboard
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                Welcome back, {user?.name}. Track and manage your appointments.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium hover:bg-amber-700 transition self-start"
            >
              <Plus className="w-4 h-4" />
              Book New Service
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                Total Bookings
              </p>
              <p className="text-3xl font-bold text-stone-900 mt-2">
                {stats.total}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-amber-700">
                Pending
              </p>
              <p className="text-3xl font-bold text-amber-700 mt-2">
                {stats.pending}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-emerald-700">
                Confirmed
              </p>
              <p className="text-3xl font-bold text-emerald-700 mt-2">
                {stats.confirmed}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-rose-700">
                Cancelled
              </p>
              <p className="text-3xl font-bold text-rose-700 mt-2">
                {stats.cancelled}
              </p>
            </div>
          </div>

          {/* Appointments List */}
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100">
              <h2 className="font-serif text-xl font-semibold text-stone-900">
                My Appointments
              </h2>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16 text-stone-500 gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
                <span className="text-sm">Loading appointments...</span>
              </div>
            ) : appointments.length === 0 ? (
              <div className="p-12 text-center">
                <p className="font-serif text-lg font-semibold text-stone-900">
                  No appointments yet
                </p>
                <p className="text-sm text-stone-500 mt-1">
                  Browse our services and request your first appointment.
                </p>
                <Link
                  href="/services"
                  className="inline-block mt-4 px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium hover:bg-amber-700 transition"
                >
                  Explore Services
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
                    <tr>
                      <th className="px-6 py-3.5 font-medium">Service</th>
                      <th className="px-6 py-3.5 font-medium">Schedule</th>
                      <th className="px-6 py-3.5 font-medium">Price</th>
                      <th className="px-6 py-3.5 font-medium">Status</th>
                      <th className="px-6 py-3.5 font-medium">Payment</th>
                      <th className="px-6 py-3.5 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {appointments.map((apt) => {
                      const service =
                        typeof apt.serviceId === "object"
                          ? (apt.serviceId as Service)
                          : null;
                      const isBusy = actionId === apt._id;

                      return (
                        <tr key={apt._id} className="hover:bg-stone-50/70">
                          <td className="px-6 py-4">
                            <p className="font-medium text-stone-900">
                              {service?.serviceName || "Salon Service"}
                            </p>
                            {service?.category && (
                              <p className="text-xs text-stone-500">
                                {service.category}
                              </p>
                            )}
                          </td>
                          <td className="px-6 py-4 text-stone-700 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-amber-600" />
                              <span>{apt.appointmentDate}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-stone-500 mt-0.5">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{apt.timeSlot}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-semibold text-stone-900 whitespace-nowrap">
                            ${apt.servicePrice ?? service?.price ?? "--"}
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={apt.status} />
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={apt.paymentStatus} />
                          </td>
                          <td className="px-6 py-4 text-right whitespace-nowrap space-x-2">
                            {apt.status === "confirmed" &&
                              apt.paymentStatus === "unpaid" && (
                                <button
                                  onClick={() => handlePayNow(apt._id)}
                                  disabled={isBusy}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-amber-600 text-white hover:bg-amber-700 transition disabled:opacity-60 cursor-pointer"
                                >
                                  {isBusy ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <CreditCard className="w-3.5 h-3.5" />
                                  )}
                                  Pay Now
                                </button>
                              )}

                            {apt.status === "pending" && (
                              <button
                                onClick={() => handleCancel(apt._id)}
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border border-rose-200 text-rose-700 hover:bg-rose-50 transition disabled:opacity-60 cursor-pointer"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <XCircle className="w-3.5 h-3.5" />
                                )}
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </ProtectedRoute>
  );
}
