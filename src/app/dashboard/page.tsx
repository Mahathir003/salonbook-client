"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Calendar,
  Clock,
  CreditCard,
  User as UserIcon,
  Loader2,
  XCircle,
  Plus,
  Eye,
  X,
  Receipt,
} from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardShell, {
  type DashboardNavItem,
} from "@/components/DashboardShell";
import StatusBadge from "@/components/StatusBadge";
import ConfirmModal from "@/components/ConfirmModal";
import ProfilePanel from "@/components/ProfilePanel";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import type { Appointment, Service, Transaction } from "@/types";

type CustomerTab = "overview" | "appointments" | "payments" | "profile";

const formatDate = (value?: string) => {
  if (!value) return "--";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
};

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<CustomerTab>("overview");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [aptRes, txRes] = await Promise.all([
        api.get<{ appointments: Appointment[] }>("/appointments/my"),
        api.get<{ transactions: Transaction[] }>("/payments/my-transactions"),
      ]);
      setAppointments(aptRes.data.appointments || []);
      setTransactions(txRes.data.transactions || []);
    } catch {
      toast.error("Failed to load your dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const load = async () => {
      try {
        const [aptRes, txRes] = await Promise.all([
          api.get<{ appointments: Appointment[] }>("/appointments/my"),
          api.get<{ transactions: Transaction[] }>("/payments/my-transactions"),
        ]);
        if (!active) return;
        setAppointments(aptRes.data.appointments || []);
        setTransactions(txRes.data.transactions || []);
      } catch {
        if (active) {
          toast.error("Failed to load your dashboard data.");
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

  const handleConfirmCancel = async () => {
    if (!cancelTargetId) return;
    setActionId(cancelTargetId);
    try {
      await api.patch(`/appointments/${cancelTargetId}/cancel`);
      toast.success("Appointment cancelled.");
      setCancelTargetId(null);
      await fetchData();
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
    if (user?.isDemo) {
      toast.error(
        "Payments are disabled in Demo Mode. Sign up with your own account to test Stripe Checkout.",
      );
      return;
    }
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

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "appointments",
      label: "My Appointments",
      icon: Calendar,
      badge: stats.pending,
    },
    { id: "payments", label: "Payment History", icon: Receipt },
    { id: "profile", label: "My Profile", icon: UserIcon },
  ];

  const tabTitles: Record<CustomerTab, { title: string; subtitle: string }> = {
    overview: {
      title: "Customer Overview",
      subtitle: `Welcome back, ${user?.name || "Customer"}. Track and manage your appointments.`,
    },
    appointments: {
      title: "My Appointments",
      subtitle: "Review your booking requests, cancel pending slots, or pay confirmed bookings.",
    },
    payments: {
      title: "Payment History",
      subtitle: "All verified Stripe payment transactions for your bookings.",
    },
    profile: {
      title: "My Profile",
      subtitle: "Keep your name, contact number, and photo up to date.",
    },
  };

  const renderAppointmentsTable = (rows: Appointment[]) => {
    if (rows.length === 0) {
      return (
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
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
            <tr>
              <th className="px-6 py-3.5 font-medium">Service</th>
              <th className="px-6 py-3.5 font-medium">Appointment</th>
              <th className="px-6 py-3.5 font-medium">Requested</th>
              <th className="px-6 py-3.5 font-medium">Price</th>
              <th className="px-6 py-3.5 font-medium">Status</th>
              <th className="px-6 py-3.5 font-medium">Payment</th>
              <th className="px-6 py-3.5 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((apt) => {
              const service =
                typeof apt.serviceId === "object"
                  ? (apt.serviceId as Service)
                  : null;
              const isBusy = actionId === apt._id;

              return (
                <tr key={apt._id} className="hover:bg-stone-50/70">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 min-w-[180px]">
                      <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200/60">
                        <Image
                          src={
                            service?.image ||
                            "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80"
                          }
                          alt={service?.serviceName || "Salon Service"}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-stone-900 truncate">
                          {service?.serviceName || "Salon Service"}
                        </p>
                        {service?.category && (
                          <p className="text-xs text-stone-500 truncate">
                            {service.category}
                          </p>
                        )}
                      </div>
                    </div>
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
                  <td className="px-6 py-4 text-xs text-stone-500 whitespace-nowrap">
                    {formatDate(apt.createdAt)}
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
                  <td className="px-6 py-4 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedApt(apt)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-stone-200 text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Details
                    </button>

                    {apt.status === "confirmed" &&
                      apt.paymentStatus === "unpaid" &&
                      (user?.isDemo ? (
                        <button
                          type="button"
                          onClick={() =>
                            toast.error(
                              "Payments are disabled in Demo Mode. Create your own account to test Stripe Checkout.",
                            )
                          }
                          title="Payments are disabled in Demo Mode"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-stone-200 text-stone-500 cursor-not-allowed"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          Pay Disabled (Demo)
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePayNow(apt._id)}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-amber-600 text-white hover:bg-amber-700 transition disabled:opacity-60 cursor-pointer"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CreditCard className="w-3.5 h-3.5" />
                          )}
                          Pay Now
                        </button>
                      ))}

                    {apt.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => setCancelTargetId(apt._id)}
                        disabled={isBusy}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-rose-200 text-rose-700 hover:bg-rose-50 transition disabled:opacity-60 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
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
    );
  };

  const selectedService =
    selectedApt && typeof selectedApt.serviceId === "object"
      ? (selectedApt.serviceId as Service)
      : null;

  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <DashboardShell
        title={tabTitles[activeTab].title}
        subtitle={tabTitles[activeTab].subtitle}
        navItems={navItems}
        activeTab={activeTab}
        onTabChange={(id) => setActiveTab(id as CustomerTab)}
        headerAction={
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-900 text-white text-xs sm:text-sm font-medium hover:bg-amber-700 transition"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Book Service</span>
          </Link>
        }
      >
        {activeTab === "profile" ? (
          <ProfilePanel />
        ) : loading ? (
          <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
            <span className="text-sm">Loading dashboard...</span>
          </div>
        ) : activeTab === "overview" ? (
          <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  Total Requests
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

            {/* Recent Appointments */}
            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-stone-900">
                  Recent Appointments
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("appointments")}
                  className="text-xs font-semibold text-amber-700 hover:text-stone-900 transition cursor-pointer"
                >
                  View All
                </button>
              </div>
              {renderAppointmentsTable(appointments.slice(0, 5))}
            </div>
          </div>
        ) : activeTab === "appointments" ? (
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
            {renderAppointmentsTable(appointments)}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
            {transactions.length === 0 ? (
              <div className="p-12 text-center">
                <p className="font-serif text-lg font-semibold text-stone-900">
                  No payments recorded yet
                </p>
                <p className="text-sm text-stone-500 mt-1">
                  Once you pay for a confirmed appointment, receipts will appear
                  here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
                    <tr>
                      <th className="px-6 py-3.5 font-medium">Service</th>
                      <th className="px-6 py-3.5 font-medium">Appointment</th>
                      <th className="px-6 py-3.5 font-medium">Amount</th>
                      <th className="px-6 py-3.5 font-medium">Reference</th>
                      <th className="px-6 py-3.5 font-medium">Status</th>
                      <th className="px-6 py-3.5 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {transactions.map((tx) => {
                      const apt =
                        typeof tx.appointmentId === "object"
                          ? (tx.appointmentId as Appointment)
                          : null;
                      const service =
                        apt && typeof apt.serviceId === "object"
                          ? (apt.serviceId as Service)
                          : null;
                      return (
                        <tr key={tx._id} className="hover:bg-stone-50/70">
                          <td className="px-6 py-4 font-medium text-stone-900">
                            {service?.serviceName || "Salon Service"}
                          </td>
                          <td className="px-6 py-4 text-stone-600 whitespace-nowrap">
                            {apt?.appointmentDate || "--"}{" "}
                            {apt?.timeSlot ? `• ${apt.timeSlot}` : ""}
                          </td>
                          <td className="px-6 py-4 font-semibold text-stone-900 whitespace-nowrap">
                            ${tx.amount} {tx.currency.toUpperCase()}
                          </td>
                          <td className="px-6 py-4 text-xs font-mono text-stone-500 whitespace-nowrap">
                            {tx.stripeSessionId.slice(0, 18)}...
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={tx.status} />
                          </td>
                          <td className="px-6 py-4 text-xs text-stone-500 whitespace-nowrap">
                            {formatDate(tx.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </DashboardShell>

      {/* Appointment Details Modal */}
      {selectedApt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-stone-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Appointment Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedApt(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                  <Image
                    src={
                      selectedService?.image ||
                      "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80"
                    }
                    alt={selectedService?.serviceName || "Service"}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="font-serif text-lg font-semibold text-stone-900">
                    {selectedService?.serviceName || "Salon Service"}
                  </p>
                  <p className="text-xs text-stone-500">
                    {selectedService?.category || "Salon"} •{" "}
                    {selectedService?.duration ?? "--"} mins
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-stone-50 rounded-xl p-4 border border-stone-100">
                <div>
                  <p className="text-xs text-stone-500">Date</p>
                  <p className="font-medium text-stone-900">
                    {selectedApt.appointmentDate}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Time Slot</p>
                  <p className="font-medium text-stone-900">
                    {selectedApt.timeSlot}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Price</p>
                  <p className="font-semibold text-stone-900">
                    ${selectedApt.servicePrice ?? selectedService?.price ?? "--"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Requested On</p>
                  <p className="font-medium text-stone-900">
                    {formatDate(selectedApt.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500 mb-1">Status</p>
                  <StatusBadge status={selectedApt.status} />
                </div>
                <div>
                  <p className="text-xs text-stone-500 mb-1">Payment</p>
                  <StatusBadge status={selectedApt.paymentStatus} />
                </div>
              </div>

              {selectedApt.message && (
                <div>
                  <p className="text-xs font-medium text-stone-500 mb-1">
                    Your Note
                  </p>
                  <p className="text-stone-700 bg-stone-50 rounded-xl p-3 border border-stone-100">
                    {selectedApt.message}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <ConfirmModal
        open={Boolean(cancelTargetId)}
        title="Cancel Appointment?"
        description="Are you sure you want to cancel this pending appointment request? This action cannot be undone."
        confirmLabel="Yes, Cancel"
        cancelLabel="Keep Booking"
        variant="danger"
        loading={actionId === cancelTargetId}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTargetId(null)}
      />
    </ProtectedRoute>
  );
}
