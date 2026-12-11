"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Copy,
  Download,
  Heart,
  Image as ImageIcon,
  Maximize2,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { formatRelativeDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Modal } from "@/components/ui/modal";

interface AssetItem {
  id: string;
  assetType: string;
  storageUrl: string;
  thumbnailUrl?: string | null;
}

interface CreationItem {
  id: string;
  generationType: string;
  prompt: string;
  model: string;
  status: string;
  createdAt: string;
  isFavorited: boolean;
  assets: AssetItem[];
}

export function CreationsGallery({ favoritesOnly = false }: { favoritesOnly?: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState<CreationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState<CreationItem | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
        type: typeFilter,
        favorites: String(favoritesOnly),
      });
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/generations?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items ?? []);
        setTotalPages(data.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, search, favoritesOnly]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const toggleFavorite = async (id: string) => {
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ generationId: id }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) =>
        favoritesOnly && !data.favorited
          ? prev.filter((item) => item.id !== id)
          : prev.map((item) =>
              item.id === id ? { ...item, isFavorited: data.favorited } : item
            )
      );
      toast.success(data.favorited ? "Added to Favorites" : "Removed from Favorites");
    }
  };

  const deleteItem = async (id: string) => {
    const res = await fetch(`/api/generations/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (selected?.id === id) setSelected(null);
      toast.success("Creation deleted.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            {favoritesOnly ? (
              <Heart className="h-6 w-6 text-pink-400" />
            ) : (
              <Sparkles className="h-6 w-6 text-cyan-400" />
            )}
            {favoritesOnly ? "Favorites" : "My Creations"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {favoritesOnly
              ? "Your starred AI-generated images, videos, posters, and campaigns."
              : "Browse, search, download, and manage all your AI generations."}
          </p>
        </div>
      </div>

      {/* Filters */}
      <search className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            type="search"
            placeholder="Search prompts..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="pl-10"
          />
        </div>
        <Select
          value={typeFilter}
          onChange={(e) => {
            setPage(1);
            setTypeFilter(e.target.value);
          }}
          className="sm:w-52"
          aria-label="Filter by content type"
        >
          <option value="ALL">All Types</option>
          <option value="IMAGE">Images</option>
          <option value="VIDEO">Videos</option>
          <option value="POSTER">Posters</option>
          <option value="AD">Ads</option>
          <option value="SOCIAL">Social Media</option>
          <option value="PRODUCT">Product Studio</option>
        </Select>
      </search>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center space-y-3">
            <ImageIcon className="h-10 w-10 text-indigo-400" />
            <p className="font-semibold">
              {favoritesOnly ? "No favorites yet" : "No creations found"}
            </p>
            <p className="max-w-sm text-xs text-[var(--text-secondary)]">
              {favoritesOnly
                ? "Star any generation in your studio or gallery to save it here."
                : "Try adjusting your filters or create a new image, poster, or video."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => {
            const firstAsset = item.assets[0];
            return (
              <Card key={item.id} className="overflow-hidden flex flex-col justify-between">
                <div className="relative aspect-square bg-[var(--bg-elevated)]">
                  {firstAsset?.assetType === "VIDEO" ? (
                    <video
                      src={firstAsset.storageUrl}
                      controls
                      className="h-full w-full object-cover"
                    />
                  ) : firstAsset?.storageUrl ? (
                    <img
                      src={firstAsset.storageUrl}
                      alt={item.prompt}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-4 text-center text-xs text-[var(--text-muted)]">
                      {item.generationType} • {item.status}
                    </div>
                  )}
                  <div className="absolute top-2 left-2 flex gap-1.5">
                    <Badge variant="default">{item.generationType}</Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    aria-label="Open full-screen preview"
                    className="absolute top-2 right-2 rounded-lg bg-black/60 p-1.5 text-white hover:bg-black/80 cursor-pointer"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>
                <CardContent className="p-4 space-y-3">
                  <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {item.prompt}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>{formatRelativeDate(item.createdAt)}</span>
                    <span>{item.status}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleFavorite(item.id)}
                        aria-label="Toggle favorite"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            item.isFavorited ? "fill-pink-500 text-pink-500" : ""
                          }`}
                        />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          navigator.clipboard.writeText(item.prompt);
                          toast.success("Prompt copied");
                        }}
                        aria-label="Copy prompt"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          router.push(
                            `/dashboard/image-generator?prompt=${encodeURIComponent(item.prompt)}`
                          )
                        }
                        aria-label="Regenerate"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-1">
                      {firstAsset?.storageUrl && (
                        <a
                          href={firstAsset.storageUrl}
                          download={`creation-${item.id}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-white/5 text-[var(--text-secondary)]"
                          aria-label="Download asset"
                        >
                          <Download className="h-4 w-4" />
                        </a>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteItem(item.id)}
                        aria-label="Delete creation"
                      >
                        <Trash2 className="h-4 w-4 text-rose-400" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-[var(--text-secondary)]">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Creation Details"
      >
        {selected && (
          <div className="space-y-4">
            {selected.assets[0]?.assetType === "VIDEO" ? (
              <video
                src={selected.assets[0].storageUrl}
                controls
                className="mx-auto max-h-[60dvh] rounded-xl"
              />
            ) : selected.assets[0]?.storageUrl ? (
              <img
                src={selected.assets[0].storageUrl}
                alt={selected.prompt}
                className="mx-auto max-h-[60dvh] rounded-xl object-contain"
              />
            ) : null}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Model: {selected.model}</span>
                <span>Type: {selected.generationType}</span>
              </div>
              <p className="text-sm">{selected.prompt}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
