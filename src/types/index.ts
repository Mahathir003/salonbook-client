export type UserRole = "customer" | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  role: UserRole;
  isBlocked: boolean;
  isDemo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ServiceStatus = "active" | "inactive";

export interface Service {
  _id: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  image: string;
  status: ServiceStatus;
  createdAt?: string;
  updatedAt?: string;
}

export type AppointmentStatus = "pending" | "confirmed" | "cancelled";
export type PaymentStatus = "unpaid" | "paid";

export interface Appointment {
  _id: string;
  customerId: string | User;
  serviceId: string | Service;
  appointmentDate: string;
  timeSlot: string;
  message?: string;
  servicePrice?: number;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Transaction {
  _id: string;
  appointmentId: string | Appointment;
  customerId: string | User;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripePaymentIntentId?: string;
  status: "pending" | "paid" | "failed";
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerDashboardStats {
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  cancelledAppointments: number;
}

export interface AdminDashboardStats {
  totalCustomers: number;
  totalActiveServices: number;
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  totalSuccessfulPayments: number;
}
