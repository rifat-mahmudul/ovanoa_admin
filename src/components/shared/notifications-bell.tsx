"use client";

import React, { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "@/lib/axios";
import { formatDate } from "@/lib/utils";
import type { ApiResponse, NotificationItem } from "@/types";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await api.get<
        ApiResponse<{ items: NotificationItem[]; unreadCount: number }>
      >("/notification");
      return res.data.data;
    },
    refetchInterval: 30000,
  });

  const markRead = useMutation({
    mutationFn: (id: string) => api.patch(`/notification/${id}/read`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markAllRead = useMutation({
    mutationFn: () => api.patch("/notification/read-all"),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const unread = data?.unreadCount ?? 0;
  const items = data?.items ?? [];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="relative p-2 rounded-full hover:bg-gray-100 text-gray-600 cursor-pointer">
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
          <h4 className="font-semibold text-sm text-gray-800">Notifications</h4>
          {unread > 0 && (
            <button
              type="button"
              onClick={() => markAllRead.mutate()}
              className="text-xs text-primary hover:underline flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto divide-y">
          {items.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400">
              No notifications yet
            </div>
          ) : (
            items.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  if (!n.isRead) markRead.mutate(n.id);
                  setOpen(false);
                }}
                className={`px-4 py-3 text-sm hover:bg-gray-50 cursor-pointer ${
                  n.isRead ? "opacity-75" : "bg-blue-50/50"
                }`}
              >
                {n.link ? (
                  <Link
                    href={n.link.replace(/^\/admin/, "") || "/"}
                    className="block space-y-0.5"
                  >
                    <p className="font-medium text-gray-900">{n.title}</p>
                    <p className="text-xs text-gray-600 line-clamp-2">
                      {n.message}
                    </p>
                    <p className="text-[11px] text-gray-400">
                      {formatDate(n.createdAt)}
                    </p>
                  </Link>
                ) : (
                  <div className="space-y-0.5">
                    <p className="font-medium text-gray-900">{n.title}</p>
                    <p className="text-xs text-gray-600">{n.message}</p>
                    <p className="text-[11px] text-gray-400">
                      {formatDate(n.createdAt)}
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
