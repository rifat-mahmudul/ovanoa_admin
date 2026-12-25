"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api, getErrorMessage } from "@/lib/axios";
import type { ApiResponse, SellerSummary } from "@/types";

export default function AdminSellersPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [country, setCountry] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-sellers", searchTerm, country],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "100" });
      if (searchTerm.trim()) params.set("searchTerm", searchTerm.trim());
      if (country.trim()) params.set("country", country.trim());
      const res = await api.get<ApiResponse<SellerSummary[]>>(
        `/seller?${params.toString()}`,
      );
      return res.data;
    },
  });

  const toggleBlock = useMutation({
    mutationFn: ({ userId, block }: { userId: string; block: boolean }) =>
      api.patch(`/user/${userId}/${block ? "block" : "unblock"}`),
    onSuccess: () => {
      toast.success("Seller status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-sellers"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const sellers = data?.data || [];
  const total = data?.meta?.total || sellers.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Seller Profile</h1>
          <p className="text-sm text-gray-500">Total Seller: {total}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search seller profile..."
              className="pl-9 bg-white h-10 w-56"
            />
          </div>
          <Input
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Filter country"
            className="bg-white h-10 w-40"
          />
        </div>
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
                  <th className="px-5 py-3 text-left">Country</th>
                  <th className="px-5 py-3 text-left">Chat Users</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Details</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sellers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">
                      No sellers found.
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
                      <td className="px-5 py-3.5 text-gray-600">
                        {s.seller?.country || "-"}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {s.seller?._count?.sellerConversations ?? 0} users
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                            s.seller?.isBlocked
                              ? "bg-red-50 text-red-600"
                              : s.sellerStatus === "approved"
                                ? "bg-green-50 text-green-700"
                                : "bg-orange-50 text-orange-600"
                          }`}
                        >
                          {s.seller?.isBlocked ? "Blocked" : s.sellerStatus}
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
                      <td className="px-5 py-3.5 text-right">
                        {s.seller && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              toggleBlock.mutate({
                                userId: s.seller!.id,
                                block: !s.seller!.isBlocked,
                              })
                            }
                            className={`h-8 cursor-pointer ${
                              s.seller.isBlocked
                                ? "text-green-600 border-green-200"
                                : "text-red-600 border-red-200"
                            }`}
                          >
                            {s.seller.isBlocked ? (
                              <>
                                <CheckCircle className="w-3.5 h-3.5 mr-1" />{" "}
                                Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="w-3.5 h-3.5 mr-1" /> Block
                              </>
                            )}
                          </Button>
                        )}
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
