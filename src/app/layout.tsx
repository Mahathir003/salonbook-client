import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "SalonBook — Effortless Salon Appointment Booking",
  description:
    "Browse curated hair, skin, makeup, and spa services, request appointments online, and pay securely via Stripe.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans bg-[#FAF8F6] text-stone-900 antialiased min-h-screen flex flex-col">
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: "#1c1917",
                color: "#fafaf9",
                borderRadius: "10px",
                fontSize: "14px",
              },
            }}
          />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
