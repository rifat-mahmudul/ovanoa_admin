"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { api, getErrorMessage } from "@/lib/axios";
import { formatDate } from "@/lib/utils";
import type { ApiResponse, ContactSupportItem } from "@/types";

export default function AdminContactSupportPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeMessage, setActiveMessage] =
    useState<ContactSupportItem | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-contacts", searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "100" });
      if (searchTerm.trim()) params.set("searchTerm", searchTerm.trim());
      const res = await api.get<ApiResponse<ContactSupportItem[]>>(
        `/contact?${params.toString()}`,
      );
      return res.data;
    },
  });

  const markRead = useMutation({
    mutationFn: (id: string) => api.patch(`/contact/${id}/read`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin-contacts"] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/contact/${id}`),
    onSuccess: () => {
      toast.success("Message deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-contacts"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const items = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contact Support</h1>
          <p className="text-sm text-gray-500">
            Total Contact: {data?.meta?.total || items.length}
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search user..."
            className="pl-9 bg-white h-10 w-60"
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
                  <th className="px-5 py-3 text-left">User Name</th>
                  <th className="px-5 py-3 text-left">Email</th>
                  <th className="px-5 py-3 text-left">Phone</th>
                  <th className="px-5 py-3 text-left">Message</th>
                  <th className="px-5 py-3 text-left">Date</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">
                      No contact support messages yet.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr
                      key={item.id}
                      className={`hover:bg-gray-50 ${
                        item.isRead ? "" : "bg-blue-50/40"
                      }`}
                    >
                      <td className="px-5 py-3.5 font-medium text-gray-900">
                        {item.name}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">{item.email}</td>
                      <td className="px-5 py-3.5 text-gray-600">
                        {item.phone || "-"}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600 max-w-[220px] truncate">
                        {item.message}
                      </td>
                      <td className="px-5 py-3.5 text-gray-500">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setActiveMessage(item);
                            if (!item.isRead) markRead.mutate(item.id);
                          }}
                          className="h-8 cursor-pointer"
                        >
                          See Full
                        </Button>
                        <button
                          type="button"
                          onClick={() => remove.mutate(item.id)}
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

      <Dialog
        open={!!activeMessage}
        onOpenChange={(open) => !open && setActiveMessage(null)}
      >
        <DialogContent className="sm:max-w-[520px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Full Message</DialogTitle>
          </DialogHeader>
          {activeMessage && (
            <div className="space-y-4 text-sm pt-2">
              <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-xl">
                <div>
                  <p className="text-xs text-gray-400">Name</p>
                  <p className="font-semibold text-gray-900">
                    {activeMessage.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Email</p>
                  <p className="font-medium text-gray-800">
                    {activeMessage.email}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Phone</p>
                  <p className="font-medium text-gray-800">
                    {activeMessage.phone || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Received</p>
                  <p className="font-medium text-gray-800">
                    {formatDate(activeMessage.createdAt)}
                  </p>
                </div>
              </div>
              <div className="border rounded-xl p-4 whitespace-pre-wrap text-gray-700 leading-relaxed">
                {activeMessage.message}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
