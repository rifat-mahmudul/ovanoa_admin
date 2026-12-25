"use client";

import React, { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  CheckCircle2,
  KeyRound,
  Mail,
  Shield,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, getErrorMessage } from "@/lib/axios";
import { getDisplayName } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

export default function AdminSettingsPage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    address: "",
  });
  const [pw, setPw] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        username: user.username || "",
        phone: user.phone || "",
        dateOfBirth: user.dateOfBirth
          ? new Date(user.dateOfBirth).toISOString().slice(0, 10)
          : "",
        gender: user.gender || "",
        address: user.address || "",
      });
    }
  }, [user]);

  const updateProfile = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v) fd.append(k, v);
      });
      return api.patch("/user/update-profile", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: async () => {
      await refreshUser();
      toast.success("Profile updated!");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const changePassword = useMutation({
    mutationFn: () =>
      api.post("/auth/change-password", {
        oldPassword: pw.oldPassword,
        newPassword: pw.newPassword,
      }),
    onSuccess: () => {
      toast.success("Password updated!");
      setPw({ oldPassword: "", newPassword: "", confirmPassword: "" });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const displayName = getDisplayName(user);

  return (
    <div className="w-full space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your admin profile and account security
        </p>
      </div>

      {/* Clean Full-width Profile Header Card */}
      <div className="w-full bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#0b467e] to-[#0174e3] text-white shadow-sm flex items-center justify-center text-2xl font-bold shrink-0">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-bold text-slate-900 truncate">
                {displayName}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-primary border border-blue-100">
                <Shield className="w-3 h-3" /> Administrator
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{user?.email}</span>
              {user?.username && (
                <>
                  <span className="text-slate-300">·</span>
                  <span>@{user.username}</span>
                </>
              )}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 bg-green-50 border border-green-100 px-3.5 py-1.5 rounded-full w-fit shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" /> Account Active
        </span>
      </div>

      {/* Balanced Full-Width 2-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateProfile.mutate();
          }}
          className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
              <UserIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Profile Information
              </h3>
              <p className="text-xs text-slate-500">
                Update your personal details and contact info
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                First Name
              </label>
              <Input
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                placeholder="First name"
                className="h-11 rounded-xl bg-slate-50/70 focus:bg-white border-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                Last Name
              </label>
              <Input
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                placeholder="Last name"
                className="h-11 rounded-xl bg-slate-50/70 focus:bg-white border-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                Username
              </label>
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="username"
                className="h-11 rounded-xl bg-slate-50/70 focus:bg-white border-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                Phone Number
              </label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 800 555 0100"
                className="h-11 rounded-xl bg-slate-50/70 focus:bg-white border-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                Date of Birth
              </label>
              <Input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) =>
                  setForm({ ...form, dateOfBirth: e.target.value })
                }
                className="h-11 rounded-xl bg-slate-50/70 focus:bg-white border-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                Gender
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600">
              Address
            </label>
            <Input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street address, city, country"
              className="h-11 rounded-xl bg-slate-50/70 focus:bg-white border-slate-200"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              disabled={updateProfile.isPending}
              className="h-11 px-7 rounded-xl font-semibold cursor-pointer"
            >
              {updateProfile.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pw.newPassword !== pw.confirmPassword) {
              toast.error("Passwords do not match");
              return;
            }
            changePassword.mutate();
          }}
          className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Change Password
              </h3>
              <p className="text-xs text-slate-500">
                Keep your account secure
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                Current Password
              </label>
              <Input
                type="password"
                required
                placeholder="Enter current password"
                value={pw.oldPassword}
                onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })}
                className="h-11 rounded-xl bg-slate-50/70 focus:bg-white border-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                New Password
              </label>
              <Input
                type="password"
                required
                placeholder="Minimum 6 characters"
                value={pw.newPassword}
                onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
                className="h-11 rounded-xl bg-slate-50/70 focus:bg-white border-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                Confirm New Password
              </label>
              <Input
                type="password"
                required
                placeholder="Retype new password"
                value={pw.confirmPassword}
                onChange={(e) =>
                  setPw({ ...pw, confirmPassword: e.target.value })
                }
                className="h-11 rounded-xl bg-slate-50/70 focus:bg-white border-slate-200"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={changePassword.isPending}
            className="w-full h-11 rounded-xl font-semibold cursor-pointer"
          >
            {changePassword.isPending ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}
