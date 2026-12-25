"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { api, getErrorMessage } from "@/lib/axios";
import { formatDate } from "@/lib/utils";
import type { ApiResponse, Category } from "@/types";

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [title, setTitle] = useState("");
  const [image, setImage] = useState<File | null>(null);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Category[]>>("/category?limit=100");
      return res.data.data || [];
    },
  });

  const saveCategory = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append("title", title);
      if (image) fd.append("image", image);
      if (editing) {
        return api.patch(`/category/${editing.id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      return api.post("/category", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      toast.success(editing ? "Category updated!" : "Category created!");
      setModalOpen(false);
      setEditing(null);
      setTitle("");
      setImage(null);
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/category/${id}`),
    onSuccess: () => {
      toast.success("Category deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-sm text-gray-500">Manage storefront categories</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setTitle("");
            setImage(null);
            setModalOpen(true);
          }}
          className="cursor-pointer flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Category
        </Button>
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
                  <th className="px-5 py-3 text-left">Category</th>
                  <th className="px-5 py-3 text-left">Products</th>
                  <th className="px-5 py-3 text-left">Date</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-blue-50 flex items-center justify-center text-xs font-bold text-primary/70">
                          {cat.image ? (
                            <Image
                              src={cat.image}
                              alt={cat.title}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            cat.title.charAt(0).toUpperCase()
                          )}
                        </div>
                        <span className="font-medium text-gray-900">
                          {cat.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">
                      {cat._count?.products ?? 0}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">
                      {formatDate(cat.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(cat);
                          setTitle(cat.title);
                          setImage(null);
                          setModalOpen(true);
                        }}
                        className="p-2 rounded-lg text-primary hover:bg-blue-50 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove.mutate(cat.id)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[440px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Category" : "Add Category"}
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveCategory.mutate();
            }}
            className="space-y-4 pt-2"
          >
            <div className="space-y-1">
              <label className="text-sm font-medium">Category Title *</label>
              <Input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Electronics"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Category Image</label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
              />
            </div>
            <Button
              type="submit"
              disabled={saveCategory.isPending}
              className="w-full h-11"
            >
              {saveCategory.isPending
                ? "Saving..."
                : editing
                  ? "Save Category"
                  : "Create Category"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
