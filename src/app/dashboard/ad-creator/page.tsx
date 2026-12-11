"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Loader2, Megaphone, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const PLATFORMS = [
  "Facebook",
  "Instagram",
  "TikTok",
  "LinkedIn",
  "YouTube",
  "WhatsApp",
  "Website banner",
];

interface AdPackage {
  headline: string;
  primaryCopy: string;
  shortDescription: string;
  ctaSuggestions: string[];
  hashtags: string[];
  variations: { angle: string; headline: string; copy: string }[];
  visualPrompt: string;
}

export default function AdCreatorPage() {
  const router = useRouter();
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [campaignGoal, setCampaignGoal] = useState("Conversions & Sales");
  const [brandTone, setBrandTone] = useState("Bold & Persuasive");
  const [offerOrDiscount, setOfferOrDiscount] = useState("");
  const [cta, setCta] = useState("Shop Now");
  const [language, setLanguage] = useState("English");
  const [generateVisual, setGenerateVisual] = useState(true);
  const [loading, setLoading] = useState(false);

  const [adPackage, setAdPackage] = useState<AdPackage | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/studios/ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          productDescription,
          targetAudience,
          platform,
          campaignGoal,
          brandTone,
          offerOrDiscount: offerOrDiscount || undefined,
          cta,
          language,
          generateVisual,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Ad creation failed.");
        return;
      }
      setAdPackage(data.adPackage);
      setImageUrl(data.imageUrl || null);
      toast.success("Advertisement package generated!");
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
            <Megaphone className="h-6 w-6 text-pink-400" />
            AI Ad Creator
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Generate high-converting ad headlines, copy variations, hashtags, and visual creatives.
          </p>
        </div>
        <Badge variant="cyan">Cost: {generateVisual ? 6 : 1} credits</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Campaign Brief</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <Label htmlFor="ad-name">Product / Service Name</Label>
                <Input
                  id="ad-name"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="AeroSound Pro Earbuds"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="ad-desc">Product Description</Label>
                <Textarea
                  id="ad-desc"
                  rows={3}
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                  placeholder="Active noise cancellation, 40h battery, titanium drivers..."
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="ad-platform">Platform</Label>
                  <Select
                    id="ad-platform"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="ad-goal">Campaign Goal</Label>
                  <Input
                    id="ad-goal"
                    value={campaignGoal}
                    onChange={(e) => setCampaignGoal(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="ad-audience">Target Audience</Label>
                <Input
                  id="ad-audience"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="Remote professionals & commuters aged 22-40"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="ad-tone">Brand Tone</Label>
                  <Input
                    id="ad-tone"
                    value={brandTone}
                    onChange={(e) => setBrandTone(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="ad-offer">Offer</Label>
                  <Input
                    id="ad-offer"
                    placeholder="20% OFF"
                    value={offerOrDiscount}
                    onChange={(e) => setOfferOrDiscount(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="ad-lang">Language</Label>
                  <Input
                    id="ad-lang"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="ad-cta">Primary CTA</Label>
                <Input
                  id="ad-cta"
                  value={cta}
                  onChange={(e) => setCta(e.target.value)}
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={generateVisual}
                  onChange={(e) => setGenerateVisual(e.target.checked)}
                />
                Generate complete visual ad creative (+5 credits)
              </label>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate Ad Campaign
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Generated Ad Package</CardTitle>
            <CardDescription>Copy variations, CTAs, and creative preview</CardDescription>
          </CardHeader>
          <CardContent>
            {adPackage ? (
              <div className="space-y-5">
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt={adPackage.headline}
                    className="max-h-72 w-full rounded-2xl border border-[var(--border-subtle)] object-cover"
                  />
                )}
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="cyan">Primary Ad</Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `${adPackage.headline}\n\n${adPackage.primaryCopy}`
                        );
                        toast.success("Ad copy copied!");
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </Button>
                  </div>
                  <h3 className="text-lg font-bold">{adPackage.headline}</h3>
                  <p className="text-sm text-[var(--text-secondary)]">{adPackage.primaryCopy}</p>
                  <p className="text-xs text-[var(--text-muted)]">{adPackage.shortDescription}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {adPackage.ctaSuggestions?.map((c) => (
                    <Badge key={c} variant="default">
                      CTA: {c}
                    </Badge>
                  ))}
                  {adPackage.hashtags?.map((h) => (
                    <Badge key={h} variant="outline">
                      {h}
                    </Badge>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {adPackage.variations?.map((v, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-1.5"
                    >
                      <p className="text-xs font-semibold text-pink-400">{v.angle}</p>
                      <p className="text-sm font-bold">{v.headline}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{v.copy}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center space-y-2">
                <Megaphone className="h-8 w-8 text-pink-400" />
                <p className="font-medium">No ad generated yet</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Fill out your campaign brief and click Generate Ad Campaign.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
