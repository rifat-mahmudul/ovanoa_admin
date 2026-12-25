"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, getErrorMessage } from "@/lib/axios";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ApiResponse, Product } from "@/types";

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["admin-products", status],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "100" });
      if (status !== "all") params.set("status", status);
      const res = await api.get<ApiResponse<Product[]>>(
        `/product/admin?${params.toString()}`,
      );
      return res.data.data || [];
    },
  });

  const approve = useMutation({
    mutationFn: (id: string) => api.patch(`/product/${id}/approve`),
    onSuccess: () => {
      toast.success("Product approved!");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const reject = useMutation({
    mutationFn: (id: string) => api.patch(`/product/${id}/reject`),
    onSuccess: () => {
      toast.success("Product rejected");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/product/${id}`),
    onSuccess: () => {
      toast.success("Product deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Request</h1>
          <p className="text-sm text-gray-500">
            Review and approve products submitted by sellers
          </p>
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm"
        >
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="all">All Products</option>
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
                  <th className="px-5 py-3 text-left">Product Name</th>
                  <th className="px-5 py-3 text-left">ID</th>
                  <th className="px-5 py-3 text-left">Seller</th>
                  <th className="px-5 py-3 text-left">Price</th>
                  <th className="px-5 py-3 text-left">Date</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">
                      No products found in this status.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-blue-50 shrink-0 flex items-center justify-center text-xs font-bold text-primary/70">
                            {p.thumbnail ? (
                              <Image
                                src={p.thumbnail}
                                alt={p.title}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              p.title.charAt(0).toUpperCase()
                            )}
                          </div>
                          <span className="font-medium text-gray-900 line-clamp-1 max-w-[180px]">
                            {p.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-500">
                        {p.id.slice(0, 8)}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {p.seller?.shopName || "-"}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-primary">
                        {formatCurrency(p.price)}{" "}
                        <span className="text-xs font-normal text-gray-400">
                          {p.unit}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-500">
                        {formatDate(p.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                            p.status === "approved"
                              ? "bg-green-50 text-green-700"
                              : p.status === "rejected"
                                ? "bg-red-50 text-red-600"
                                : "bg-orange-50 text-orange-600"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                        {p.status !== "approved" && (
                          <Button
                            size="sm"
                            onClick={() => approve.mutate(p.id)}
                            className="bg-green-600 hover:bg-green-700 h-8 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5 mr-1" /> Approve
                          </Button>
                        )}
                        {p.status !== "rejected" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => reject.mutate(p.id)}
                            className="text-orange-600 border-orange-200 hover:bg-orange-50 h-8 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5 mr-1" /> Reject
                          </Button>
                        )}
                        <button
                          type="button"
                          onClick={() => remove.mutate(p.id)}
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
