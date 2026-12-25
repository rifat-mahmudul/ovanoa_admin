"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, getErrorMessage } from "@/lib/axios";
import { formatDate } from "@/lib/utils";
import type { ApiResponse, SellerSummary } from "@/types";

export default function AdminVerificationsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-verifications", status],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "100" });
      if (status !== "all") params.set("sellerStatus", status);
      const res = await api.get<ApiResponse<SellerSummary[]>>(
        `/seller?${params.toString()}`,
      );
      return res.data;
    },
  });

  const approve = useMutation({
    mutationFn: (id: string) => api.patch(`/seller/${id}/approve`),
    onSuccess: () => {
      toast.success("Seller verified!");
      queryClient.invalidateQueries({ queryKey: ["admin-verifications"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const reject = useMutation({
    mutationFn: (id: string) => api.patch(`/seller/${id}/reject`),
    onSuccess: () => {
      toast.success("Verification rejected");
      queryClient.invalidateQueries({ queryKey: ["admin-verifications"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/seller/${id}`),
    onSuccess: () => {
      toast.success("Seller removed");
      queryClient.invalidateQueries({ queryKey: ["admin-verifications"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const sellers = data?.data || [];
  const total = data?.meta?.total || sellers.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Shop Verification Request
          </h1>
          <p className="text-sm text-gray-500">Total Request: {total}</p>
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm"
        >
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="all">All Requests</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3 text-left">Seller ID</th>
                  <th className="px-5 py-3 text-left">Shop Name</th>
                  <th className="px-5 py-3 text-left">Request Date</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Docs</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sellers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">
                      No verification requests found.
                    </td>
                  </tr>
                ) : (
                  sellers.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-500">
                        {s.id.slice(0, 8)}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-gray-900">
                        {s.shopName}
                      </td>
                      <td className="px-5 py-3.5 text-gray-500">
                        {formatDate(s.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                            s.sellerStatus === "approved"
                              ? "bg-green-50 text-green-700"
                              : s.sellerStatus === "rejected"
                                ? "bg-red-50 text-red-600"
                                : "bg-orange-50 text-orange-600"
                          }`}
                        >
                          {s.sellerStatus}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/verifications/${s.id}`}
                          className="text-primary hover:underline text-xs font-semibold"
                        >
                          See Details
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                        {s.sellerStatus !== "approved" && (
                          <Button
                            size="sm"
                            onClick={() => approve.mutate(s.id)}
                            className="bg-green-600 hover:bg-green-700 h-8 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5 mr-1" /> Approve
                          </Button>
                        )}
                        {s.sellerStatus !== "rejected" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => reject.mutate(s.id)}
                            className="text-orange-600 border-orange-200 hover:bg-orange-50 h-8 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5 mr-1" /> Reject
                          </Button>
                        )}
                        <button
                          type="button"
                          onClick={() => remove.mutate(s.id)}
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer align-middle"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
