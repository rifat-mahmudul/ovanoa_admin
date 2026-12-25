"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api, getErrorMessage } from "@/lib/axios";
import { formatDate, getDisplayName } from "@/lib/utils";
import type { ApiResponse, User } from "@/types";

export default function AdminBuyersPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [country, setCountry] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-buyers", searchTerm, country],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "100" });
      if (searchTerm.trim()) params.set("searchTerm", searchTerm.trim());
      if (country.trim()) params.set("country", country.trim());
      const res = await api.get<ApiResponse<User[]>>(
        `/user?${params.toString()}`,
      );
      return res.data;
    },
  });

  const toggleBlock = useMutation({
    mutationFn: ({ id, block }: { id: string; block: boolean }) =>
      api.patch(`/user/${id}/${block ? "block" : "unblock"}`),
    onSuccess: () => {
      toast.success("User status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-buyers"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const users = (data?.data || []).filter((u) => u.role !== "admin");
  const total = data?.meta?.total || users.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Buyer Profile</h1>
          <p className="text-sm text-gray-500">Total Users: {total}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search buyer..."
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
                  <th className="px-5 py-3 text-left">User ID</th>
                  <th className="px-5 py-3 text-left">Name</th>
                  <th className="px-5 py-3 text-left">Country</th>
                  <th className="px-5 py-3 text-left">Email</th>
                  <th className="px-5 py-3 text-left">Joining Date</th>
                  <th className="px-5 py-3 text-left">Activity</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-500">
                        {u.id.slice(0, 8)}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-gray-900">
                        {getDisplayName(u)}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {u.country || "-"}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">{u.email}</td>
                      <td className="px-5 py-3.5 text-gray-500">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            u.isBlocked
                              ? "bg-red-50 text-red-600"
                              : "bg-green-50 text-green-700"
                          }`}
                        >
                          {u.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            toggleBlock.mutate({
                              id: u.id,
                              block: !u.isBlocked,
                            })
                          }
                          className={`h-8 cursor-pointer ${
                            u.isBlocked
                              ? "text-green-600 border-green-200"
                              : "text-red-600 border-red-200"
                          }`}
                        >
                          {u.isBlocked ? (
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
