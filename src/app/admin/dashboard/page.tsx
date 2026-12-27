"use client";

import { useEffect, useState, useCallback, FormEvent, ChangeEvent } from "react";
import Image from "next/image";
import {
  LayoutDashboard,
  Users,
  Scissors,
  Calendar,
  CreditCard,
  User as UserIcon,
  Loader2,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Pencil,
  Upload,
  Eye,
  X,
  ShieldBan,
  ShieldCheck,
  Power,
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
import api from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/imgbb";
import type {
  AdminDashboardStats,
  Appointment,
  Service,
  ServiceStatus,
  Transaction,
  User,
} from "@/types";

type AdminTab =
  | "overview"
  | "services"
  | "appointments"
  | "users"
  | "transactions"
  | "profile";

const SERVICE_CATEGORIES = [
  "Haircut & Styling",
  "Hair Coloring",
  "Hair Treatment",
  "Facial & Skincare",
  "Makeup",
  "Manicure & Pedicure",
  "Spa & Massage",
];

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

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  // Add / Edit Service form state
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState(SERVICE_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("60");
  const [status, setStatus] = useState<ServiceStatus>("active");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingService, setSavingService] = useState(false);

  // Modals
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    variant?: "danger" | "default";
    onConfirm: () => Promise<void>;
  } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [statsRes, aptsRes, srvRes, customersRes, txRes] =
        await Promise.all([
          api.get<{ stats: AdminDashboardStats }>("/dashboard/admin"),
          api.get<{ appointments: Appointment[] }>("/appointments/admin/all"),
          api.get<{ services: Service[] }>("/services/admin/all"),
          api.get<{ users: User[] }>("/users/admin/customers"),
          api.get<{ transactions: Transaction[] }>(
            "/payments/admin/transactions",
          ),
        ]);

      setStats(statsRes.data.stats);
      setAppointments(aptsRes.data.appointments || []);
      setServices(srvRes.data.services || []);
      setCustomers(customersRes.data.users || []);
      setTransactions(txRes.data.transactions || []);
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
        const [statsRes, aptsRes, srvRes, customersRes, txRes] =
          await Promise.all([
            api.get<{ stats: AdminDashboardStats }>("/dashboard/admin"),
            api.get<{ appointments: Appointment[] }>("/appointments/admin/all"),
            api.get<{ services: Service[] }>("/services/admin/all"),
            api.get<{ users: User[] }>("/users/admin/customers"),
            api.get<{ transactions: Transaction[] }>(
              "/payments/admin/transactions",
            ),
          ]);

        if (!active) return;
        setStats(statsRes.data.stats);
        setAppointments(aptsRes.data.appointments || []);
        setServices(srvRes.data.services || []);
        setCustomers(customersRes.data.users || []);
        setTransactions(txRes.data.transactions || []);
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

  const resetServiceForm = () => {
    setEditingService(null);
    setServiceName("");
    setCategory(SERVICE_CATEGORIES[0]);
    setPrice("");
    setDuration("60");
    setStatus("active");
    setImage("");
    setDescription("");
    setShowServiceForm(false);
  };

  const openCreateService = () => {
    resetServiceForm();
    setShowServiceForm(true);
  };

  const openEditService = (srv: Service) => {
    setEditingService(srv);
    setServiceName(srv.serviceName);
    setCategory(srv.category);
    setPrice(String(srv.price));
    setDuration(String(srv.duration));
    setStatus(srv.status);
    setImage(srv.image);
    setDescription(srv.description);
    setShowServiceForm(true);
  };

  const handleServiceImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    setUploadingImage(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Service image uploaded!");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload service image.",
      );
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!serviceName.trim() || !category.trim() || !description.trim()) {
      toast.error("Please fill all required service fields.");
      return;
    }
    if (!image) {
      toast.error("Please upload a service image.");
      return;
    }
    if (Number(price) <= 0) {
      toast.error("Price must be a positive number.");
      return;
    }
    if (Number(duration) <= 0) {
      toast.error("Duration must be a positive number (in minutes).");
      return;
    }

    setSavingService(true);
    try {
      const payload = {
        serviceName: serviceName.trim(),
        category: category.trim(),
        price: Number(price),
        duration: Number(duration),
        image,
        description: description.trim(),
        status,
      };

      if (editingService) {
        await api.patch(`/services/${editingService._id}`, payload);
        toast.success("Service updated successfully!");
      } else {
        await api.post("/services", payload);
        toast.success("Service created successfully!");
      }

      resetServiceForm();
      await loadData();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to save service.";
      toast.error(message);
    } finally {
      setSavingService(false);
    }
  };

  const handleToggleServiceStatus = async (srv: Service) => {
    const nextStatus: ServiceStatus =
      srv.status === "active" ? "inactive" : "active";
    setActionId(srv._id);
    try {
      await api.patch(`/services/${srv._id}`, { status: nextStatus });
      toast.success(
        `Service marked as ${nextStatus === "active" ? "active" : "inactive"}.`,
      );
      await loadData();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not update service status.";
      toast.error(message);
    } finally {
      setActionId(null);
    }
  };

  const handleDeleteService = async (id: string) => {
    setActionId(id);
    try {
      await api.delete(`/services/${id}`);
      toast.success("Service deleted.");
      setConfirmState(null);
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

  const handleAppointmentStatus = async (
    id: string,
    nextStatus: "confirmed" | "cancelled",
  ) => {
    setActionId(id);
    try {
      const { data } = await api.patch<{ message?: string }>(
        `/appointments/${id}/status`,
        { status: nextStatus },
      );
      toast.success(data?.message || `Appointment ${nextStatus}.`);
      setConfirmState(null);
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

  const handleToggleBlockUser = async (target: User) => {
    const nextBlocked = !target.isBlocked;
    setActionId(target._id);
    try {
      await api.patch(`/users/admin/${target._id}/block`, {
        isBlocked: nextBlocked,
      });
      toast.success(
        `User ${nextBlocked ? "blocked" : "unblocked"} successfully.`,
      );
      setConfirmState(null);
      await loadData();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not update user status.";
      toast.error(message);
    } finally {
      setActionId(null);
    }
  };

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "services",
      label: "Manage Services",
      icon: Scissors,
      badge: services.length,
    },
    {
      id: "appointments",
      label: "Manage Appointments",
      icon: Calendar,
      badge: stats?.pendingAppointments,
    },
    {
      id: "users",
      label: "Manage Users",
      icon: Users,
      badge: customers.length,
    },
    { id: "transactions", label: "Transactions", icon: Receipt },
    { id: "profile", label: "My Profile", icon: UserIcon },
  ];

  const tabMeta: Record<AdminTab, { title: string; subtitle: string }> = {
    overview: {
      title: "Admin Overview",
      subtitle: "Monitor salon bookings, customers, services, and payments.",
    },
    services: {
      title: "Manage Services",
      subtitle: "Add, edit, activate/deactivate, or remove salon services.",
    },
    appointments: {
      title: "Manage Appointments",
      subtitle: "Review customer requests, confirm pending slots, or cancel bookings.",
    },
    users: {
      title: "Manage Users",
      subtitle: "View registered customers and control platform access.",
    },
    transactions: {
      title: "Transactions",
      subtitle: "Verified Stripe payment records (read-only).",
    },
    profile: {
      title: "My Profile",
      subtitle: "Update your administrator name, phone number, and photo.",
    },
  };

  const selectedAptCustomer =
    selectedApt && typeof selectedApt.customerId === "object"
      ? (selectedApt.customerId as User)
      : null;
  const selectedAptService =
    selectedApt && typeof selectedApt.serviceId === "object"
      ? (selectedApt.serviceId as Service)
      : null;

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell
        title={tabMeta[activeTab].title}
        subtitle={tabMeta[activeTab].subtitle}
        navItems={navItems}
        activeTab={activeTab}
        onTabChange={(id) => setActiveTab(id as AdminTab)}
        headerAction={
          activeTab === "services" ? (
            <button
              type="button"
              onClick={() =>
                showServiceForm ? resetServiceForm() : openCreateService()
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-900 text-white text-xs sm:text-sm font-medium hover:bg-amber-700 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {showServiceForm ? "Close Form" : "Add Service"}
            </button>
          ) : undefined
        }
      >
        {activeTab === "profile" ? (
          <ProfilePanel />
        ) : loading ? (
          <div className="flex items-center justify-center py-20 text-stone-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
            <span className="text-sm">Loading admin data...</span>
          </div>
        ) : activeTab === "overview" ? (
          <div className="space-y-8">
            {/* All 6 required overview stats */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-stone-500">
                  <p className="text-xs font-medium uppercase tracking-wider">
                    Registered Customers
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
                  {stats?.totalActiveServices ?? 0}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-stone-500">
                  <p className="text-xs font-medium uppercase tracking-wider">
                    Total Appointments
                  </p>
                  <Calendar className="w-4 h-4 text-stone-500" />
                </div>
                <p className="text-3xl font-bold text-stone-900 mt-2">
                  {stats?.totalAppointments ?? 0}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-amber-700">
                  <p className="text-xs font-medium uppercase tracking-wider">
                    Pending Appointments
                  </p>
                  <Calendar className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-3xl font-bold text-amber-700 mt-2">
                  {stats?.pendingAppointments ?? 0}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-emerald-700">
                  <p className="text-xs font-medium uppercase tracking-wider">
                    Confirmed Appointments
                  </p>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-3xl font-bold text-emerald-700 mt-2">
                  {stats?.confirmedAppointments ?? 0}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-emerald-700">
                  <p className="text-xs font-medium uppercase tracking-wider">
                    Successful Payments
                  </p>
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-3xl font-bold text-emerald-700 mt-2">
                  {stats?.totalSuccessfulPayments ?? 0}
                </p>
              </div>
            </div>

            {/* Quick recent appointments */}
            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-stone-900">
                  Latest Appointment Requests
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("appointments")}
                  className="text-xs font-semibold text-amber-700 hover:text-stone-900 transition cursor-pointer"
                >
                  Manage All
                </button>
              </div>
              {appointments.length === 0 ? (
                <div className="p-10 text-center text-sm text-stone-500">
                  No appointments found yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
                      <tr>
                        <th className="px-6 py-3 font-medium">Customer</th>
                        <th className="px-6 py-3 font-medium">Service</th>
                        <th className="px-6 py-3 font-medium">Schedule</th>
                        <th className="px-6 py-3 font-medium">Status</th>
                        <th className="px-6 py-3 font-medium">Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {appointments.slice(0, 5).map((apt) => {
                        const customer =
                          typeof apt.customerId === "object"
                            ? (apt.customerId as User)
                            : null;
                        const service =
                          typeof apt.serviceId === "object"
                            ? (apt.serviceId as Service)
                            : null;
                        return (
                          <tr key={apt._id} className="hover:bg-stone-50/70">
                            <td className="px-6 py-3.5 font-medium text-stone-900">
                              {customer?.name || "Customer"}
                            </td>
                            <td className="px-6 py-3.5 text-stone-700">
                              {service?.serviceName || "Service"}
                            </td>
                            <td className="px-6 py-3.5 text-stone-600 whitespace-nowrap">
                              {apt.appointmentDate} • {apt.timeSlot}
                            </td>
                            <td className="px-6 py-3.5">
                              <StatusBadge status={apt.status} />
                            </td>
                            <td className="px-6 py-3.5">
                              <StatusBadge status={apt.paymentStatus} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === "services" ? (
          <div className="space-y-6">
            {showServiceForm && (
              <form
                onSubmit={handleSaveService}
                className="bg-white rounded-2xl border border-stone-200/80 p-6 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    {editingService ? "Update Service" : "Add New Service"}
                  </h2>
                  <button
                    type="button"
                    onClick={resetServiceForm}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Service Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      placeholder="e.g. Keratin Smoothing Therapy"
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    >
                      {SERVICE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Price (USD) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="45"
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Estimated Duration (minutes) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="60"
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Service Image (Upload via ImgBB) *
                    </label>
                    <div className="flex items-center gap-3">
                      {image && (
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-stone-200 shrink-0 bg-stone-100">
                          <Image
                            src={image}
                            alt="Service preview"
                            fill
                            sizes="48px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      )}
                      <label className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-stone-400 bg-stone-50 text-sm font-medium text-stone-700 hover:border-amber-600 hover:bg-amber-50/40 transition cursor-pointer">
                        {uploadingImage ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                            Uploading to ImgBB...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-amber-600" />
                            {image ? "Replace Image" : "Upload Service Image"}
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleServiceImageUpload}
                          disabled={uploadingImage}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as ServiceStatus)
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the treatment, steps, and benefits..."
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-none"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={savingService || uploadingImage}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium hover:bg-amber-700 transition disabled:opacity-60 cursor-pointer"
                  >
                    {savingService && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    {editingService ? "Update Service" : "Create Service"}
                  </button>
                  <button
                    type="button"
                    onClick={resetServiceForm}
                    className="px-5 py-2.5 rounded-full border border-stone-300 text-sm font-medium text-stone-700 hover:bg-stone-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
              {services.length === 0 ? (
                <div className="p-12 text-center text-sm text-stone-500">
                  No services found. Click &quot;Add Service&quot; to create one.
                </div>
              ) : (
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
                      {services.map((srv) => {
                        const isBusy = actionId === srv._id;
                        return (
                          <tr key={srv._id} className="hover:bg-stone-50/70">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3 min-w-[180px]">
                                <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200/60">
                                  <Image
                                    src={
                                      srv.image ||
                                      "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80"
                                    }
                                    alt={srv.serviceName}
                                    fill
                                    sizes="44px"
                                    className="object-cover"
                                    unoptimized
                                  />
                                </div>
                                <span className="font-medium text-stone-900">
                                  {srv.serviceName}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-stone-600">
                              {srv.category}
                            </td>
                            <td className="px-6 py-4 font-semibold text-stone-900">
                              ${srv.price}
                            </td>
                            <td className="px-6 py-4 text-stone-600 whitespace-nowrap">
                              {srv.duration} mins
                            </td>
                            <td className="px-6 py-4">
                              <StatusBadge status={srv.status} />
                            </td>
                            <td className="px-6 py-4 text-right whitespace-nowrap space-x-1.5">
                              <button
                                type="button"
                                onClick={() => openEditService(srv)}
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-stone-200 text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleServiceStatus(srv)}
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-amber-200 text-amber-800 hover:bg-amber-50 transition disabled:opacity-60 cursor-pointer"
                              >
                                <Power className="w-3.5 h-3.5" />
                                {srv.status === "active"
                                  ? "Deactivate"
                                  : "Activate"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmState({
                                    title: "Delete Service?",
                                    description: `Are you sure you want to permanently delete "${srv.serviceName}"?`,
                                    confirmLabel: "Delete",
                                    variant: "danger",
                                    onConfirm: () =>
                                      handleDeleteService(srv._id),
                                  })
                                }
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-rose-200 text-rose-700 hover:bg-rose-50 transition disabled:opacity-60 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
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
                      <th className="px-6 py-3.5 font-medium">Requested</th>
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
                              ${apt.servicePrice ?? service?.price ?? "--"}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-stone-700 whitespace-nowrap">
                            <p>{apt.appointmentDate}</p>
                            <p className="text-xs text-stone-500">
                              {apt.timeSlot}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-xs text-stone-500 whitespace-nowrap">
                            {formatDate(apt.createdAt)}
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
                            {apt.status === "pending" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleAppointmentStatus(apt._id, "confirmed")
                                }
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition disabled:opacity-60 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Confirm
                              </button>
                            )}
                            {(apt.status === "pending" ||
                              apt.status === "confirmed") && (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmState({
                                    title: "Cancel Appointment?",
                                    description:
                                      apt.paymentStatus === "paid"
                                        ? `Cancel ${customer?.name || "this customer"}'s PAID appointment for ${service?.serviceName || "this service"} on ${apt.appointmentDate}? Cancelling here does not automatically issue a Stripe refund.`
                                        : `Cancel ${customer?.name || "this customer"}'s appointment for ${service?.serviceName || "this service"} on ${apt.appointmentDate}?`,
                                    confirmLabel: "Cancel Appointment",
                                    variant: "danger",
                                    onConfirm: () =>
                                      handleAppointmentStatus(
                                        apt._id,
                                        "cancelled",
                                      ),
                                  })
                                }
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
            )}
          </div>
        ) : activeTab === "users" ? (
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
            {customers.length === 0 ? (
              <div className="p-12 text-center text-sm text-stone-500">
                No registered customers found yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
                    <tr>
                      <th className="px-6 py-3.5 font-medium">Customer</th>
                      <th className="px-6 py-3.5 font-medium">Phone</th>
                      <th className="px-6 py-3.5 font-medium">Joined</th>
                      <th className="px-6 py-3.5 font-medium">Account Status</th>
                      <th className="px-6 py-3.5 font-medium text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {customers.map((customer) => {
                      const isBusy = actionId === customer._id;
                      return (
                        <tr key={customer._id} className="hover:bg-stone-50/70">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              {customer.image ? (
                                <Image
                                  src={customer.image}
                                  alt={customer.name}
                                  width={36}
                                  height={36}
                                  className="w-9 h-9 rounded-full object-cover border border-stone-200 shrink-0"
                                  unoptimized
                                />
                              ) : (
                                <div className="w-9 h-9 rounded-full bg-stone-900 text-amber-400 flex items-center justify-center text-xs font-bold shrink-0">
                                  {customer.name.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <p className="font-medium text-stone-900">
                                  {customer.name}
                                </p>
                                <p className="text-xs text-stone-500">
                                  {customer.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-stone-600">
                            {customer.phone || "--"}
                          </td>
                          <td className="px-6 py-4 text-xs text-stone-500 whitespace-nowrap">
                            {formatDate(customer.createdAt)}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                customer.isBlocked
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
                              }`}
                            >
                              {customer.isBlocked ? "Blocked" : "Active"}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right whitespace-nowrap space-x-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedUser(customer)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-stone-200 text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  title: customer.isBlocked
                                    ? "Unblock Customer?"
                                    : "Block Customer?",
                                  description: customer.isBlocked
                                    ? `Restore platform access for ${customer.name}?`
                                    : `Block ${customer.name} from accessing protected features?`,
                                  confirmLabel: customer.isBlocked
                                    ? "Unblock"
                                    : "Block User",
                                  variant: customer.isBlocked
                                    ? "default"
                                    : "danger",
                                  onConfirm: () =>
                                    handleToggleBlockUser(customer),
                                })
                              }
                              disabled={isBusy}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition disabled:opacity-60 cursor-pointer ${
                                customer.isBlocked
                                  ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                  : "border-rose-200 text-rose-700 hover:bg-rose-50"
                              }`}
                            >
                              {customer.isBlocked ? (
                                <>
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  Unblock
                                </>
                              ) : (
                                <>
                                  <ShieldBan className="w-3.5 h-3.5" />
                                  Block
                                </>
                              )}
                            </button>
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
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden">
            {transactions.length === 0 ? (
              <div className="p-12 text-center text-sm text-stone-500">
                No payment transactions recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-500 border-b border-stone-200/80">
                    <tr>
                      <th className="px-6 py-3.5 font-medium">Customer</th>
                      <th className="px-6 py-3.5 font-medium">Service</th>
                      <th className="px-6 py-3.5 font-medium">Appointment</th>
                      <th className="px-6 py-3.5 font-medium">Amount</th>
                      <th className="px-6 py-3.5 font-medium">Stripe Ref</th>
                      <th className="px-6 py-3.5 font-medium">Status</th>
                      <th className="px-6 py-3.5 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {transactions.map((tx) => {
                      const customer =
                        typeof tx.customerId === "object"
                          ? (tx.customerId as User)
                          : null;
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
                          <td className="px-6 py-4">
                            <p className="font-medium text-stone-900">
                              {customer?.name || "Customer"}
                            </p>
                            <p className="text-xs text-stone-500">
                              {customer?.email || ""}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-stone-700">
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
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="bg-stone-50 rounded-xl p-4 border border-stone-100 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-stone-500">Customer</p>
                  <p className="font-medium text-stone-900">
                    {selectedAptCustomer?.name || "Customer"}
                  </p>
                  <p className="text-xs text-stone-500">
                    {selectedAptCustomer?.email || ""}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Phone</p>
                  <p className="font-medium text-stone-900">
                    {selectedAptCustomer?.phone || "--"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Service</p>
                  <p className="font-medium text-stone-900">
                    {selectedAptService?.serviceName || "Salon Service"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Price</p>
                  <p className="font-semibold text-stone-900">
                    $
                    {selectedApt.servicePrice ??
                      selectedAptService?.price ??
                      "--"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Schedule</p>
                  <p className="font-medium text-stone-900">
                    {selectedApt.appointmentDate} • {selectedApt.timeSlot}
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
              <div>
                <p className="text-xs font-medium text-stone-500 mb-1">
                  Customer Message
                </p>
                <p className="text-stone-700 bg-stone-50 rounded-xl p-3 border border-stone-100">
                  {selectedApt.message || "No additional message provided."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-stone-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Customer Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-center gap-4">
                {selectedUser.image ? (
                  <Image
                    src={selectedUser.image}
                    alt={selectedUser.name}
                    width={56}
                    height={56}
                    className="w-14 h-14 rounded-2xl object-cover border border-stone-200 shrink-0"
                    unoptimized
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-stone-900 text-amber-400 flex items-center justify-center font-serif text-xl font-bold shrink-0">
                    {selectedUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-serif text-lg font-bold text-stone-900">
                    {selectedUser.name}
                  </p>
                  <p className="text-xs text-stone-500">{selectedUser.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 bg-stone-50 rounded-xl p-4 border border-stone-100">
                <div>
                  <p className="text-xs text-stone-500">Phone</p>
                  <p className="font-medium text-stone-900">
                    {selectedUser.phone || "--"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Role</p>
                  <p className="font-medium text-stone-900 capitalize">
                    {selectedUser.role}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500">Joined</p>
                  <p className="font-medium text-stone-900">
                    {formatDate(selectedUser.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-stone-500 mb-1">Status</p>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      selectedUser.isBlocked
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {selectedUser.isBlocked ? "Blocked" : "Active"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ""}
        description={confirmState?.description || ""}
        confirmLabel={confirmState?.confirmLabel || "Confirm"}
        variant={confirmState?.variant || "danger"}
        loading={Boolean(actionId)}
        onConfirm={() => {
          if (confirmState) {
            void confirmState.onConfirm();
          }
        }}
        onCancel={() => setConfirmState(null)}
      />
    </ProtectedRoute>
  );
}
