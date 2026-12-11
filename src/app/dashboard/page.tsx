import Link from "next/link";
import {
  ArrowRight,
  Clapperboard,
  Coins,
  Image as ImageIcon,
  Layers,
  Megaphone,
  Package,
  Share2,
  Sparkles,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { getUserCreditBalance } from "@/lib/credits";
import { formatCredits, formatRelativeDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const QUICK_TOOLS = [
  {
    href: "/dashboard/image-generator",
    title: "AI Image Generator",
    desc: "Photorealistic & stylized visuals",
    icon: ImageIcon,
    color: "from-cyan-500 to-indigo-500",
  },
  {
    href: "/dashboard/video-generator",
    title: "AI Video Generator",
    desc: "Text & image to cinematic video",
    icon: Clapperboard,
    color: "from-purple-500 to-pink-500",
  },
  {
    href: "/dashboard/poster-maker",
    title: "AI Poster Maker",
    desc: "Campaigns with editable overlays",
    icon: Layers,
    color: "from-indigo-500 to-cyan-500",
  },
  {
    href: "/dashboard/ad-creator",
    title: "AI Ad Creator",
    desc: "Headlines, copy & visual ads",
    icon: Megaphone,
    color: "from-pink-500 to-amber-500",
  },
  {
    href: "/dashboard/social-studio",
    title: "Social Media Studio",
    desc: "Multi-platform post packages",
    icon: Share2,
    color: "from-emerald-500 to-cyan-500",
  },
  {
    href: "/dashboard/product-studio",
    title: "Product Marketing",
    desc: "Product promos & lifestyle shots",
    icon: Package,
    color: "from-violet-500 to-fuchsia-500",
  },
];

const POPULAR_STYLES = [
  "Photorealistic",
  "Luxury Advertisement",
  "Cinematic",
  "3D Render",
  "Product Photography",
  "Minimalist",
  "Anime",
  "Architecture",
];

export default async function DashboardPage() {
  const user = await requireUser();
  const [wallet, totalGenerations, imagesCreated, videosCreated, recentCreations, trendingTemplates] =
    await Promise.all([
      getUserCreditBalance(user.id),
      prisma.generation.count({ where: { userId: user.id } }),
      prisma.generation.count({
        where: {
          userId: user.id,
          generationType: { in: ["IMAGE", "POSTER", "AD", "SOCIAL", "PRODUCT"] },
          status: "COMPLETED",
        },
      }),
      prisma.generation.count({
        where: { userId: user.id, generationType: "VIDEO", status: "COMPLETED" },
      }),
      prisma.generation.findMany({
        where: { userId: user.id },
        include: { assets: true },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.template.findMany({
        where: { isActive: true, isTrending: true },
        take: 4,
      }),
    ]);

  const stats = [
    {
      label: "Total Generations",
      value: formatCredits(totalGenerations),
      icon: Sparkles,
      accent: "text-indigo-400",
    },
    {
      label: "Images Created",
      value: formatCredits(imagesCreated),
      icon: ImageIcon,
      accent: "text-cyan-400",
    },
    {
      label: "Videos Created",
      value: formatCredits(videosCreated),
      icon: Clapperboard,
      accent: "text-pink-400",
    },
    {
      label: "Credits Remaining",
      value: formatCredits(wallet.balance),
      icon: Coins,
      accent: "text-emerald-400",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="studio-glow-border rounded-3xl p-6 sm:p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Badge variant="cyan">Welcome back</Badge>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Hello, {user.name || "Creator"} — Ready to create?
          </h1>
          <p className="max-w-xl text-sm text-[var(--text-secondary)]">
            Launch any AI studio below, enhance your prompts with Gemini, or pick a
            trending template to ship your next campaign.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/prompt-enhancer">
            <Button variant="secondary">
              <Wand2 className="h-4 w-4 text-cyan-400" />
              Prompt Enhancer
            </Button>
          </Link>
          <Link href="/dashboard/image-generator">
            <Button>
              <Sparkles className="h-4 w-4" />
              New Image
            </Button>
          </Link>
        </div>
      </section>

      {/* Overview Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="text-xs font-medium uppercase tracking-wider">
                  {stat.label}
                </CardDescription>
                <Icon className={`h-4 w-4 ${stat.accent}`} />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold font-mono">{stat.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Quick Generation Tools */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Quick Generation Tools</h2>
          <Link
            href="/dashboard/templates"
            className="text-xs text-cyan-400 hover:underline inline-flex items-center gap-1"
          >
            Browse Templates <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link key={tool.href} href={tool.href} className="group">
                <Card className="h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-indigo-400/40">
                  <CardContent className="flex items-center gap-4 p-5">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.color} text-white shadow-lg`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm group-hover:text-cyan-300 transition-colors">
                        {tool.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] truncate">
                        {tool.desc}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Creations & Trending Templates */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Creations</CardTitle>
              <CardDescription>Your latest AI-generated outputs</CardDescription>
            </div>
            <Link href="/dashboard/creations">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentCreations.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center space-y-3">
                <Sparkles className="mx-auto h-8 w-8 text-indigo-400" />
                <p className="text-sm font-medium">No creations yet</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Generate your first AI image, poster, or ad to see it here.
                </p>
                <Link href="/dashboard/image-generator">
                  <Button size="sm">Create First Image</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentCreations.map((gen) => (
                  <div
                    key={gen.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {gen.assets[0]?.storageUrl ? (
                        <img
                          src={gen.assets[0].thumbnailUrl || gen.assets[0].storageUrl}
                          alt="Creation preview"
                          className="h-12 w-12 rounded-lg object-cover shrink-0 border border-[var(--border-subtle)]"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300">
                          <Sparkles className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{gen.prompt}</p>
                        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                          <span>{gen.generationType}</span>
                          <span>•</span>
                          <span>{formatRelativeDate(gen.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant={
                        gen.status === "COMPLETED"
                          ? "success"
                          : gen.status === "FAILED"
                          ? "destructive"
                          : "warning"
                      }
                    >
                      {gen.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-cyan-400" />
              <CardTitle>Trending Templates</CardTitle>
            </div>
            <CardDescription>One-click starting points</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {trendingTemplates.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                Run database seed to load curated templates.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {trendingTemplates.map((tpl) => (
                  <Link
                    key={tpl.id}
                    href={`/dashboard/templates?highlight=${tpl.id}`}
                    className="group overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-cyan-400/40 transition-colors"
                  >
                    <img
                      src={tpl.previewUrl}
                      alt={tpl.title}
                      className="h-24 w-full object-cover"
                    />
                    <div className="p-2.5">
                      <p className="truncate text-xs font-semibold group-hover:text-cyan-300">
                        {tpl.title}
                      </p>
                      <p className="text-[10px] text-[var(--text-muted)]">{tpl.category}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Popular Creative Styles
              </p>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_STYLES.map((style) => (
                  <Link
                    key={style}
                    href={`/dashboard/image-generator?style=${encodeURIComponent(style)}`}
                  >
                    <Badge variant="outline" className="hover:border-cyan-400/40 cursor-pointer">
                      {style}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
