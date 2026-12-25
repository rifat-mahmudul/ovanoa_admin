"use client";

import React from "react";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/axios";
import type { ApiResponse, BannerData } from "@/types";

const SLOTS: Array<{
  key: keyof Omit<BannerData, "id">;
  removeKey: string;
  label: string;
}> = [
  {
    key: "topLeftBanners",
    removeKey: "removeTopLeftBanners",
    label: "Top Left Banners",
  },
  {
    key: "topMiddleUpBanners",
    removeKey: "removeTopMiddleUpBanners",
    label: "Top Middle Up Banners",
  },
  {
    key: "topMiddleDownBanners",
    removeKey: "removeTopMiddleDownBanners",
    label: "Top Middle Down Banners",
  },
  {
    key: "topRightBanners",
    removeKey: "removeTopRightBanners",
    label: "Top Right Banners",
  },
  {
    key: "middleSectionBanners",
    removeKey: "removeMiddleSectionBanners",
    label: "Middle Section Banners",
  },
  {
    key: "lowerSectionBanners",
    removeKey: "removeLowerSectionBanners",
    label: "Lower Section Banners",
  },
];

export default function AdminBannersPage() {
  const queryClient = useQueryClient();

  const { data: banner, isLoading } = useQuery({
    queryKey: ["banners"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<BannerData>>("/banners");
      return res.data.data;
    },
  });

  const uploadSlot = useMutation({
    mutationFn: async ({
      field,
      files,
    }: {
      field: string;
      files: File[];
    }) => {
      const fd = new FormData();
      files.forEach((f) => fd.append(field, f));
      if (banner?.id) {
        return api.patch(`/banners/${banner.id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      return api.post("/banners", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      toast.success("Banners updated!");
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const removeBanner = useMutation({
    mutationFn: async ({
      removeKey,
      url,
    }: {
      removeKey: string;
      url: string;
    }) => {
      if (!banner?.id) return;
      const fd = new FormData();
      fd.append(removeKey, url);
      return api.patch(`/banners/${banner.id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      toast.success("Banner removed");
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Upload Banner Ads</h1>
        <p className="text-sm text-gray-500">
          Manage all 6 homepage promotional banner slots
        </p>
      </div>

      <div className="space-y-6">
        {SLOTS.map((slot) => {
          const urls = banner?.[slot.key] || [];
          return (
            <div
              key={slot.key}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bold text-gray-900">{slot.label}</h2>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white text-xs font-semibold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Add More
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      if (files.length > 0) {
                        uploadSlot.mutate({ field: slot.key, files });
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {urls.length === 0 ? (
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center text-xs text-gray-400">
                  No custom banners uploaded yet (storefront shows default fallback image).
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {urls.map((url) => (
                    <div
                      key={url}
                      className="relative h-32 rounded-xl overflow-hidden border border-gray-200 group"
                    >
                      <Image
                        src={url}
                        alt={slot.label}
                        fill
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          removeBanner.mutate({
                            removeKey: slot.removeKey,
                            url,
                          })
                        }
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-red-600 shadow hover:bg-white cursor-pointer"
                        title="Delete banner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
