"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Layers, Loader2, RefreshCw, Sparkles, Type } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const POSTER_CATEGORIES = [
  "Business Promotion",
  "Restaurant Promotion",
  "Product Advertisement",
  "Event Poster",
  "Education",
  "Tourism",
  "Real Estate",
  "Festival Greetings",
  "Social Media Marketing",
  "Sale and Discount",
  "YouTube Thumbnail",
  "Instagram Post",
];

export default function PosterMakerPage() {
  const router = useRouter();
  const [category, setCategory] = useState(POSTER_CATEGORIES[0]);
  const [purpose, setPurpose] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");
  const [ctaText, setCtaText] = useState("Learn More");
  const [contactInfo, setContactInfo] = useState("");
  const [brandColors, setBrandColors] = useState("Deep Navy, Indigo & Cyan");
  const [language, setLanguage] = useState("English");
  const [style, setStyle] = useState("Luxury Advertisement");
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "4:5" | "3:2" | "16:9" | "9:16">("4:5");
  const [generateImage, setGenerateImage] = useState(true);
  const [showOverlay, setShowOverlay] = useState(true);
  const [loading, setLoading] = useState(false);

  const [resultImage, setResultImage] = useState<string | null>(null);
  const [overlayHeadline, setOverlayHeadline] = useState("");
  const [overlaySubheadline, setOverlaySubheadline] = useState("");
  const [overlayCta, setOverlayCta] = useState("");

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!businessName.trim() || !purpose.trim()) {
      toast.error("Please fill in Business Name and Poster Purpose.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/studios/poster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          purpose,
          businessName,
          headline: headline || undefined,
          description: description || undefined,
          ctaText: ctaText || undefined,
          contactInfo: contactInfo || undefined,
          brandColors,
          language,
          style,
          aspectRatio,
          generateImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Poster generation failed.");
        return;
      }
      setOverlayHeadline(data.copy.headline);
      setOverlaySubheadline(data.copy.subheadline);
      setOverlayCta(data.copy.ctaText || ctaText);
      if (data.imageUrl) setResultImage(data.imageUrl);
      toast.success("Poster concept generated!");
      router.refresh();
    } catch {
      toast.error("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Layers className="h-6 w-6 text-indigo-400" />
            AI Poster Maker
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Generate AI poster artwork, headlines, and copy with an editable text-overlay workflow.
          </p>
        </div>
        <Badge variant="cyan">Cost: {generateImage ? 6 : 1} credits</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Poster Brief</CardTitle>
            <CardDescription>Define campaign details and brand identity</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="pm-cat">Category</Label>
                  <Select
                    id="pm-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {POSTER_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pm-ar">Aspect Ratio</Label>
                  <Select
                    id="pm-ar"
                    value={aspectRatio}
                    onChange={(e) =>
                      setAspectRatio(e.target.value as "1:1" | "4:5" | "3:2" | "16:9" | "9:16")
                    }
                  >
                    <option value="4:5">4:5 (Poster / IG)</option>
                    <option value="1:1">1:1 (Square)</option>
                    <option value="9:16">9:16 (Story)</option>
                    <option value="16:9">16:9 (Banner)</option>
                    <option value="3:2">3:2 (Print)</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="pm-biz">Business / Product Name</Label>
                <Input
                  id="pm-biz"
                  placeholder="Nova Coffee Roasters"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="pm-purpose">Poster Purpose</Label>
                <Textarea
                  id="pm-purpose"
                  rows={2}
                  placeholder="Weekend 30% off seasonal cold brew launch..."
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="pm-head">Headline (optional)</Label>
                  <Input
                    id="pm-head"
                    placeholder="Auto-generated if blank"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pm-cta">CTA Text</Label>
                  <Input
                    id="pm-cta"
                    value={ctaText}
                    onChange={(e) => setCtaText(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="pm-colors">Brand Colors</Label>
                  <Input
                    id="pm-colors"
                    value={brandColors}
                    onChange={(e) => setBrandColors(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pm-lang">Language</Label>
                  <Input
                    id="pm-lang"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="pm-style">Visual Style</Label>
                  <Select
                    id="pm-style"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                  >
                    <option value="Luxury Advertisement">Luxury Advertisement</option>
                    <option value="Minimalist">Minimalist</option>
                    <option value="Photorealistic">Photorealistic</option>
                    <option value="3D Render">3D Render</option>
                    <option value="Illustration">Illustration</option>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pm-contact">Contact Info</Label>
                  <Input
                    id="pm-contact"
                    placeholder="novaroasters.com"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={generateImage}
                  onChange={(e) => setGenerateImage(e.target.checked)}
                />
                Also generate AI poster background artwork (+5 credits)
              </label>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate Poster
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Interactive Editable Overlay Preview */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Poster Canvas &amp; Editable Text Overlay</CardTitle>
              <CardDescription>
                Edit headline &amp; CTA directly for 100% crisp typography
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowOverlay((s) => !s)}
              >
                <Type className="h-3.5 w-3.5" />
                {showOverlay ? "Hide Overlay" : "Show Overlay"}
              </Button>
              {resultImage && (
                <a
                  href={resultImage}
                  download="poster-artwork.png"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 text-xs hover:bg-white/5"
                >
                  <Download className="h-3.5 w-3.5" />
                  Artwork
                </a>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative mx-auto max-w-md overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-gradient-to-br from-indigo-950 via-[#0a0f24] to-cyan-950 aspect-[4/5]">
              {resultImage && (
                <img
                  src={resultImage}
                  alt="Generated poster background"
                  className="h-full w-full object-cover"
                />
              )}
              {showOverlay && (
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/80 via-black/20 to-black/40 p-6 text-white">
                  <div className="flex items-center justify-between text-xs uppercase tracking-widest opacity-90">
                    <span>{businessName || "YOUR BRAND"}</span>
                    <span>{category}</span>
                  </div>
                  <div className="space-y-3">
                    <h2 className="text-2xl font-extrabold leading-tight">
                      {overlayHeadline || "Your AI Poster Headline"}
                    </h2>
                    <p className="text-sm text-slate-200">
                      {overlaySubheadline ||
                        "Generate a poster to populate AI copy, or customize this overlay text below."}
                    </p>
                    <div className="flex items-center justify-between pt-2">
                      <span className="inline-block rounded-full bg-cyan-400 px-4 py-1.5 text-xs font-bold text-slate-950">
                        {overlayCta || ctaText}
                      </span>
                      {contactInfo && (
                        <span className="text-xs text-slate-300">{contactInfo}</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {overlayHeadline && (
              <div className="grid gap-3 sm:grid-cols-3 pt-2">
                <Input
                  value={overlayHeadline}
                  onChange={(e) => setOverlayHeadline(e.target.value)}
                  aria-label="Edit overlay headline"
                  placeholder="Headline"
                />
                <Input
                  value={overlaySubheadline}
                  onChange={(e) => setOverlaySubheadline(e.target.value)}
                  aria-label="Edit overlay subheadline"
                  placeholder="Subheadline"
                />
                <div className="flex gap-2">
                  <Input
                    value={overlayCta}
                    onChange={(e) => setOverlayCta(e.target.value)}
                    aria-label="Edit overlay CTA"
                    placeholder="CTA"
                  />
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={() => handleGenerate()}
                    disabled={loading}
                    title="Regenerate poster"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
