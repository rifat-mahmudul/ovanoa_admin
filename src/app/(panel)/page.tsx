"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Package,
  Store,
  Users,
} from "lucide-react";
import { DualLineChart } from "@/components/shared/line-chart";
import { api } from "@/lib/axios";
import type { ApiResponse } from "@/types";

interface AdminAnalytics {
  kpis: {
    totalUsers: number;
    totalSellers: number;
    verifiedSellers: number;
    totalProducts: number;
    pendingProducts: number;
    pendingVerifications: number;
    totalContacts: number;
  };
  joiningReport: Array<{ label: string; users: number; sellers: number }>;
}

export default function AdminDashboardPage() {
  const [period, setPeriod] = useState<"day" | "week" | "month" | "year">("year");

  const { data } = useQuery({
    queryKey: ["admin-analytics", period],
    queryFn: async () => {
      const res = await api.get<ApiResponse<AdminAnalytics>>(
        `/analytics/admin?period=${period}`,
      );
      return res.data.data;
    },
  });

  const k = data?.kpis || {
    totalUsers: 0,
    totalSellers: 0,
    verifiedSellers: 0,
    totalProducts: 0,
    pendingProducts: 0,
    pendingVerifications: 0,
    totalContacts: 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Platform Overview & Reports</p>
      </div>

      {/* 4 KPI Cards matching Figma */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 font-medium">Total User</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {k.totalUsers.toLocaleString()}
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Seller</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {k.totalSellers.toLocaleString()}
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Store className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 font-medium">Verified Seller</p>
            <p className="text-3xl font-bold text-green-600 mt-1">
              {k.verifiedSellers.toLocaleString()}
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Product</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {k.totalProducts.toLocaleString()}
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Joining Report Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-gray-900">
            User and Seller Joining Report
          </h2>
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg w-fit">
            {(["day", "week", "month", "year"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                  period === p
                    ? "bg-white text-primary shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <DualLineChart
          labels={(data?.joiningReport || []).map((r) => r.label)}
          series={[
            {
              label: "User",
              color: "#0174e3",
              dashed: true,
              values: (data?.joiningReport || []).map((r) => r.users),
            },
            {
              label: "Seller",
              color: "#9333ea",
              dashed: true,
              values: (data?.joiningReport || []).map((r) => r.sellers),
            },
          ]}
        />
      </div>
    </div>
  );
}
