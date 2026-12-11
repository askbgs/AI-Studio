"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LayoutTemplate, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface TemplateItem {
  id: string;
  title: string;
  description: string;
  category: string;
  toolType: string;
  aspectRatio: string;
  previewUrl: string;
  prompt: string;
  isTrending: boolean;
}

const CATEGORIES = [
  "All",
  "Business Ads",
  "Product Promotion",
  "Restaurant Ads",
  "Tourism Posters",
  "Social Media Posts",
  "YouTube Thumbnails",
  "Festival Greetings",
  "Event Posters",
  "Fashion Ads",
  "Real Estate Ads",
];

function getToolRoute(toolType: string): string {
  switch (toolType) {
    case "POSTER":
      return "/dashboard/poster-maker";
    case "AD":
      return "/dashboard/ad-creator";
    case "SOCIAL":
      return "/dashboard/social-studio";
    case "PRODUCT":
      return "/dashboard/product-studio";
    case "VIDEO":
      return "/dashboard/video-generator";
    default:
      return "/dashboard/image-generator";
  }
}

export function TemplatesBrowser({ templates }: { templates: TemplateItem[] }) {
  const router = useRouter();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return templates.filter((t) => {
      const catMatch = category === "All" || t.category === category;
      const q = search.trim().toLowerCase();
      const textMatch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [templates, category, search]);

  const handleUseTemplate = (tpl: TemplateItem) => {
    const baseRoute = getToolRoute(tpl.toolType);
    const params = new URLSearchParams({
      prompt: tpl.prompt,
      aspectRatio: tpl.aspectRatio,
    });
    router.push(`${baseRoute}?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <LayoutTemplate className="h-6 w-6 text-cyan-400" />
          Creative Templates Library
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Start with proven prompts and aspect ratios across 10 marketing categories.
        </p>
      </div>

      <search className="space-y-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            type="search"
            placeholder="Search templates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                category === c
                  ? "bg-indigo-500 text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </search>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tpl) => (
          <Card key={tpl.id} className="overflow-hidden flex flex-col justify-between">
            <div>
              <div className="relative aspect-[4/3] bg-[var(--bg-elevated)]">
                <img
                  src={tpl.previewUrl}
                  alt={tpl.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <Badge variant="default">{tpl.category}</Badge>
                  <Badge variant="cyan">{tpl.aspectRatio}</Badge>
                </div>
              </div>
              <CardContent className="p-5 space-y-2">
                <h3 className="font-bold text-base">{tpl.title}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{tpl.description}</p>
                <p className="rounded-xl bg-[var(--bg-primary)] p-2.5 text-[11px] text-[var(--text-muted)] line-clamp-2 border border-[var(--border-subtle)]">
                  {tpl.prompt}
                </p>
              </CardContent>
            </div>
            <div className="px-5 pb-5">
              <Button className="w-full" onClick={() => handleUseTemplate(tpl)}>
                Use Template
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
