"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  ChevronLeft,
  ExternalLink,
  FileText,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, getErrorMessage } from "@/lib/axios";
import { formatDate, getDisplayName } from "@/lib/utils";
import type { ApiResponse, SellerSummary } from "@/types";

function DocPreview({ label, url }: { label: string; url: string }) {
  const isPdf = url.toLowerCase().includes(".pdf");
  return (
    <div className="border rounded-xl p-3 bg-gray-50 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-700">{label}</span>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-primary hover:underline inline-flex items-center gap-1"
        >
          Open <ExternalLink className="w-3 h-3" />
        </a>
      </div>
      {isPdf ? (
        <div className="h-44 rounded-lg bg-white border flex flex-col items-center justify-center text-gray-500 gap-2">
          <FileText className="w-10 h-10 text-primary" />
          <span className="text-xs">PDF Document</span>
        </div>
      ) : (
        <div className="relative h-48 rounded-lg overflow-hidden bg-white border">
          <Image src={url} alt={label} fill className="object-contain" />
        </div>
      )}
    </div>
  );
}

export default function AdminVerificationDetailPage() {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: seller, isLoading } = useQuery({
    queryKey: ["admin-seller-detail", params.id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<SellerSummary>>(
        `/seller/${params.id}`,
      );
      return res.data.data;
    },
    enabled: !!params.id,
  });

  const approve = useMutation({
    mutationFn: () => api.patch(`/seller/${params.id}/approve`),
    onSuccess: () => {
      toast.success("Shop approved and verified!");
      queryClient.invalidateQueries({
        queryKey: ["admin-seller-detail", params.id],
      });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const reject = useMutation({
    mutationFn: () => api.patch(`/seller/${params.id}/reject`),
    onSuccess: () => {
      toast.success("Shop verification rejected");
      queryClient.invalidateQueries({
        queryKey: ["admin-seller-detail", params.id],
      });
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

  if (!seller) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center">
        Seller not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/verifications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-primary"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Requests
        </Link>

        <div className="flex items-center gap-2">
          {seller.sellerStatus !== "approved" && (
            <Button
              onClick={() => approve.mutate()}
              className="bg-green-600 hover:bg-green-700 cursor-pointer"
            >
              <Check className="w-4 h-4 mr-1" /> Approve Shop
            </Button>
          )}
          {seller.sellerStatus !== "rejected" && (
            <Button
              variant="outline"
              onClick={() => reject.mutate()}
              className="text-red-600 border-red-200 hover:bg-red-50 cursor-pointer"
            >
              <X className="w-4 h-4 mr-1" /> Reject
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {seller.shopName}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Owner: {getDisplayName(seller.seller)} ({seller.seller?.email}) ·
              Joined {formatDate(seller.createdAt)}
            </p>
          </div>
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
              seller.sellerStatus === "approved"
                ? "bg-green-50 text-green-700"
                : seller.sellerStatus === "rejected"
                  ? "bg-red-50 text-red-600"
                  : "bg-orange-50 text-orange-600"
            }`}
          >
            {seller.sellerStatus}
          </span>
        </div>

        <p className="text-sm text-gray-600 bg-blue-50/50 rounded-xl p-4 border border-blue-100">
          {seller.discription || "No shop description provided."}
        </p>
      </div>

      {/* Submitted KYC Documents */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-4">
        <h2 className="text-lg font-bold text-gray-900">
          Verification Documents (KYC)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {seller.nationalId && seller.nationalId.length > 0 ? (
            seller.nationalId.map((url, idx) => (
              <DocPreview
                key={url}
                label={`National ID (${idx === 0 ? "Front" : "Back"})`}
                url={url}
              />
            ))
          ) : (
            <div className="border-2 border-dashed rounded-xl p-6 text-center text-sm text-gray-400">
              National ID not uploaded yet
            </div>
          )}

          {seller.tradeLicense ? (
            <DocPreview label="Trade License" url={seller.tradeLicense} />
          ) : (
            <div className="border-2 border-dashed rounded-xl p-6 text-center text-sm text-gray-400">
              Trade License not uploaded yet
            </div>
          )}

          {seller.shopInfo && (
            <DocPreview label="Additional Shop Info" url={seller.shopInfo} />
          )}
        </div>
      </div>
    </div>
  );
}
