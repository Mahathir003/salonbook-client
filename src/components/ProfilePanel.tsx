"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import Image from "next/image";
import {
  User as UserIcon,
  Phone,
  Upload,
  Loader2,
  Mail,
  Shield,
  Lock,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/imgbb";
import type { User } from "@/types";

export default function ProfilePanel() {
  const { user, refreshUser } = useAuth();
  const isDemo = Boolean(user?.isDemo);

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [image, setImage] = useState(user?.image || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Profile photo uploaded!");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Image upload failed.";
      toast.error(msg);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      toast.error("Profile editing is disabled in Demo Mode.");
      return;
    }
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      await api.patch<{ user: User }>("/users/profile", {
        name: name.trim(),
        phone: phone.trim(),
        image: image.trim(),
      });
      await refreshUser();
      toast.success("Profile updated successfully!");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to update profile.";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-stone-100">
        {image ? (
          <Image
            src={image}
            alt={name || "Profile"}
            width={80}
            height={80}
            className="w-20 h-20 rounded-2xl object-cover border border-stone-200 shrink-0"
            unoptimized
          />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-stone-900 text-amber-400 flex items-center justify-center text-2xl font-serif font-bold shrink-0">
            {(user?.name || "U").charAt(0).toUpperCase()}
          </div>
        )}
        <div className="space-y-1.5">
          <h2 className="font-serif text-xl font-bold text-stone-900">
            {user?.name}
          </h2>
          <p className="text-sm text-stone-500 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" />
            {user?.email}
          </p>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
            <Shield className="w-3 h-3" />
            {user?.role}
          </span>
        </div>
      </div>

      {isDemo && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            Profile editing and photo uploads are locked on the shared Demo
            Customer account. Create your own account to customize your profile.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Full Name
          </label>
          <div className="relative">
            <UserIcon className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              disabled={isDemo}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition disabled:bg-stone-100 disabled:text-stone-500 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Phone Number
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="tel"
              disabled={isDemo}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1700-000000"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition disabled:bg-stone-100 disabled:text-stone-500 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-stone-700">
            Profile Image (Upload or URL)
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <label
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm font-medium text-stone-700 transition shrink-0 ${
                isDemo
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-stone-100 cursor-pointer"
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 text-amber-600" />
                  Upload Image
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                disabled={uploading || isDemo}
                className="hidden"
              />
            </label>
            <input
              type="url"
              disabled={isDemo}
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="Or paste an image URL..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition disabled:bg-stone-100 disabled:text-stone-500 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving || uploading || isDemo}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {isDemo ? "Locked in Demo Mode" : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
