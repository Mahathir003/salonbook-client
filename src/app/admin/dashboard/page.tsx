"use client";

import { useEffect, useState, useCallback, FormEvent } from "react";
import {
  Users,
  Scissors,
  Calendar,
  CreditCard,
  Loader2,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatusBadge from "@/components/StatusBadge";
import api from "@/lib/api";
import type { Appointment, Service, User } from "@/types";

interface DashboardStats {
  totalCustomers: number;
  totalActiveServices: number;
  pendingAppointments: number;
  totalSuccessfulPayments: number;
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<"appointments" | "services">(
    "appointments",
  );
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  // Add Service form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState("Hair Treatment");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("60");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [savingService, setSavingService] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [aptsRes, srvRes, customersRes] = await Promise.all([
        api.get<{ appointments: Appointment[] }>("/appointments/admin/all"),
        api.get<{ services: Service[] }>("/services/admin/all"),
        api.get<{ users: User[] }>("/users/admin/customers"),
      ]);

      const fetchedAppointments = aptsRes.data.appointments || [];
      const fetchedServices = srvRes.data.services || [];
      const fetchedCustomers = customersRes.data.users || [];

      setAppointments(fetchedAppointments);
      setServices(fetchedServices);
      setStats({
        totalCustomers: fetchedCustomers.length,
        totalActiveServices: fetchedServices.filter(
          (s) => s.status === "active",
        ).length,
        pendingAppointments: fetchedAppointments.filter(
          (a) => a.status === "pending",
        ).length,
        totalSuccessfulPayments: fetchedAppointments.filter(
          (a) => a.paymentStatus === "paid",
        ).length,
      });
    } catch {
      toast.error("Failed to load admin dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [aptsRes, srvRes, customersRes] = await Promise.all([
          api.get<{ appointments: Appointment[] }>("/appointments/admin/all"),
          api.get<{ services: Service[] }>("/services/admin/all"),
          api.get<{ users: User[] }>("/users/admin/customers"),
        ]);

        if (!active) return;

        const fetchedAppointments = aptsRes.data.appointments || [];
        const fetchedServices = srvRes.data.services || [];
        const fetchedCustomers = customersRes.data.users || [];

        setAppointments(fetchedAppointments);
        setServices(fetchedServices);
        setStats({
          totalCustomers: fetchedCustomers.length,
          totalActiveServices: fetchedServices.filter(
            (s) => s.status === "active",
          ).length,
          pendingAppointments: fetchedAppointments.filter(
            (a) => a.status === "pending",
          ).length,
          totalSuccessfulPayments: fetchedAppointments.filter(
            (a) => a.paymentStatus === "paid",
          ).length,
        });
      } catch {
        if (active) {
          toast.error("Failed to load admin dashboard data.");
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
  }, []);

  const handleAppointmentStatus = async (
    id: string,
    status: "confirmed" | "cancelled",
  ) => {
    setActionId(id);
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      toast.success(`Appointment ${status}.`);
      await loadData();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not update appointment status.";
      toast.error(message);
    } finally {
      setActionId(null);
    }
  };

  const handleCreateService = async (e: FormEvent) => {
    e.preventDefault();
    if (!serviceName.trim() || !price || !description.trim()) {
      toast.error("Please fill all required service fields.");
      return;
    }

    setSavingService(true);
    try {
      await api.post("/services", {
        serviceName: serviceName.trim(),
        category,
        price: Number(price),
        duration: Number(duration) || 60,
        image:
          image.trim() ||
          "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80",
        description: description.trim(),
        status: "active",
      });
      toast.success("Service created successfully!");
      setServiceName("");
      setPrice("");
      setDuration("60");
      setImage("");
      setDescription("");
      setShowAddForm(false);
      await loadData();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to create service.";
      toast.error(message);
    } finally {
      setSavingService(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    setActionId(id);
    try {
      await api.delete(`/services/${id}`);
      toast.success("Service deleted.");
      await loadData();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not delete service.";
      toast.error(message);
    } finally {
      setActionId(null);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="min-h-screen flex flex-col">
        <Navbar />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Header */}
          <div className="mb-8">
            <h1 className="font-serif text-3xl font-bold text-stone-900">
              Admin Panel
            </h1>
            <p className="text-sm text-stone-600 mt-1">
              Manage appointments, salon services, and monitor activity.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between text-stone-500">
                <p className="text-xs font-medium uppercase tracking-wider">
                  Customers
                </p>
                <Users className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-3xl font-bold text-stone-900 mt-2">
                {stats?.totalCustomers ?? 0}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between text-stone-500">
                <p className="text-xs font-medium uppercase tracking-wider">
                  Active Services
                </p>
                <Scissors className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-3xl font-bold text-stone-900 mt-2">
                {stats?.totalActiveServices ?? services.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between text-stone-500">
                <p className="text-xs font-medium uppercase tracking-wider">
                  Pending
                </p>
                <Calendar className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-3xl font-bold text-amber-700 mt-2">
                {stats?.pendingAppointments ??
                  appointments.filter((a) => a.status === "pending").length}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between text-stone-500">
                <p className="text-xs font-medium uppercase tracking-wider">
                  Paid Bookings
                </p>
                <CreditCard className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-bold text-emerald-700 mt-2">
                {stats?.totalSuccessfulPayments ?? 0}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="inline-flex bg-stone-200/70 p-1 rounded-full">
              <button
                onClick={() => setActiveTab("appointments")}
                className={`px-5 py-2 rounded-full text-sm font-medium transition cursor-pointer ${
                  activeTab === "appointments"
                    ? "bg-stone-900 text-white shadow-sm"
                    : "text-stone-700 hover:text-stone-900"
                }`}
              >
                Appointments ({appointments.length})
              </button>
              <button
                onClick={() => setActiveTab("services")}
                className={`px-5 py-2 rounded-full text-sm font-medium transition cursor-pointer ${
                  activeTab === "services"
                    ? "bg-stone-900 text-white shadow-sm"
                    : "text-stone-700 hover:text-stone-900"
                }`}
              >
                Services ({services.length})
              </button>
            </div>

            {activeTab === "services" && (
              <button
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-900 text-white text-sm font-medium hover:bg-amber-700 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {showAddForm ? "Close Form" : "Add Service"}
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
              <span className="text-sm">Loading admin data...</span>
            </div>
          ) : activeTab === "appointments" ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
              {appointments.length === 0 ? (
                <div className="p-12 text-center text-sm text-stone-500">
                  No appointments found yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
                      <tr>
                        <th className="px-6 py-3.5 font-medium">Customer</th>
                        <th className="px-6 py-3.5 font-medium">Service</th>
                        <th className="px-6 py-3.5 font-medium">Schedule</th>
                        <th className="px-6 py-3.5 font-medium">Status</th>
                        <th className="px-6 py-3.5 font-medium">Payment</th>
                        <th className="px-6 py-3.5 font-medium text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {appointments.map((apt) => {
                        const customer =
                          typeof apt.customerId === "object"
                            ? (apt.customerId as User)
                            : null;
                        const service =
                          typeof apt.serviceId === "object"
                            ? (apt.serviceId as Service)
                            : null;
                        const isBusy = actionId === apt._id;
                        const displayDate = apt.appointmentDate;

                        return (
                          <tr key={apt._id} className="hover:bg-stone-50/70">
                            <td className="px-6 py-4">
                              <p className="font-medium text-stone-900">
                                {customer?.name || "Customer"}
                              </p>
                              <p className="text-xs text-stone-500">
                                {customer?.email || ""}
                              </p>
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-medium text-stone-900">
                                {service?.serviceName || "Service"}
                              </p>
                              <p className="text-xs text-stone-500">
                                ${service?.price ?? "--"}
                              </p>
                            </td>
                            <td className="px-6 py-4 text-stone-700 whitespace-nowrap">
                              <p>{displayDate}</p>
                              <p className="text-xs text-stone-500">
                                {apt.timeSlot}
                              </p>
                            </td>
                            <td className="px-6 py-4">
                              <StatusBadge status={apt.status} />
                            </td>
                            <td className="px-6 py-4">
                              <StatusBadge status={apt.paymentStatus} />
                            </td>
                            <td className="px-6 py-4 text-right whitespace-nowrap space-x-2">
                              {apt.status === "pending" && (
                                <>
                                  <button
                                    onClick={() =>
                                      handleAppointmentStatus(
                                        apt._id,
                                        "confirmed",
                                      )
                                    }
                                    disabled={isBusy}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition disabled:opacity-60 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Confirm
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleAppointmentStatus(
                                        apt._id,
                                        "cancelled",
                                      )
                                    }
                                    disabled={isBusy}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border border-rose-200 text-rose-700 hover:bg-rose-50 transition disabled:opacity-60 cursor-pointer"
                                  >
                                    <XCircle className="w-3.5 h-3.5" />
                                    Cancel
                                  </button>
                                </>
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
          ) : (
            <div className="space-y-6">
              {showAddForm && (
                <form
                  onSubmit={handleCreateService}
                  className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-sm space-y-4"
                >
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    Add New Service
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      placeholder="Service Name"
                      className="px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />
                    <input
                      type="text"
                      required
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Category (e.g. Hair Treatment)"
                      className="px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />
                    <input
                      type="number"
                      required
                      min="1"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="Price (USD)"
                      className="px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />
                    <input
                      type="number"
                      required
                      min="10"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="Duration (minutes)"
                      className="px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />
                  </div>
                  <input
                    type="url"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="Image URL (optional)"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                  <textarea
                    rows={2}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short description of the service..."
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-none"
                  />
                  <button
                    type="submit"
                    disabled={savingService}
                    className="px-6 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium hover:bg-amber-700 transition disabled:opacity-60 cursor-pointer"
                  >
                    {savingService ? "Saving..." : "Create Service"}
                  </button>
                </form>
              )}

              <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
                      <tr>
                        <th className="px-6 py-3.5 font-medium">Service</th>
                        <th className="px-6 py-3.5 font-medium">Category</th>
                        <th className="px-6 py-3.5 font-medium">Price</th>
                        <th className="px-6 py-3.5 font-medium">Duration</th>
                        <th className="px-6 py-3.5 font-medium">Status</th>
                        <th className="px-6 py-3.5 font-medium text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {services.map((srv) => (
                        <tr key={srv._id} className="hover:bg-stone-50/70">
                          <td className="px-6 py-4 font-medium text-stone-900">
                            {srv.serviceName}
                          </td>
                          <td className="px-6 py-4 text-stone-600">
                            {srv.category}
                          </td>
                          <td className="px-6 py-4 font-semibold text-stone-900">
                            ${srv.price}
                          </td>
                          <td className="px-6 py-4 text-stone-600">
                            {srv.duration} mins
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={srv.status} />
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleDeleteService(srv._id)}
                              disabled={actionId === srv._id}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border border-rose-200 text-rose-700 hover:bg-rose-50 transition disabled:opacity-60 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>

        <Footer />
      </div>
    </ProtectedRoute>
  );
}
