"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Loader2, Package, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface ProductCampaign {
  marketingHeadline: string;
  productDescription: string;
  salesCaption: string;
  adCopy: string;
  lifestylePrompt: string;
}

export default function ProductStudioPage() {
  const router = useRouter();
  const [productName, setProductName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discount, setDiscount] = useState("");
  const [targetMarket, setTargetMarket] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [productImageUrl, setProductImageUrl] = useState("");
  const [generateVisual, setGenerateVisual] = useState(true);
  const [loading, setLoading] = useState(false);

  const [campaign, setCampaign] = useState<ProductCampaign | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    if (res.ok) {
      const data = await res.json();
      setProductImageUrl(data.url);
      toast.success("Product photo uploaded.");
    } else {
      toast.error("Failed to upload product photo.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/studios/product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          brandName: brandName || undefined,
          description,
          price: price || undefined,
          discount: discount || undefined,
          targetMarket,
          platform,
          productImageUrl: productImageUrl || undefined,
          generateVisual,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Product campaign failed.");
        return;
      }
      setCampaign(data.campaign);
      setImageUrl(data.imageUrl || null);
      toast.success("Product marketing kit generated!");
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
            <Package className="h-6 w-6 text-violet-400" />
            Product Marketing Studio
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Generate product descriptions, headlines, sales captions, and lifestyle photography.
          </p>
        </div>
        <Badge variant="cyan">Cost: {generateVisual ? 6 : 1} credits</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="pr-name">Product Name</Label>
                  <Input
                    id="pr-name"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Ceramic Matcha Set"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pr-brand">Brand Name</Label>
                  <Input
                    id="pr-brand"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Kanso Living"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="pr-desc">Product Description</Label>
                <Textarea
                  id="pr-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Handcrafted matte stoneware bowl, bamboo whisk, and ceremonial scoop..."
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="pr-price">Price</Label>
                  <Input
                    id="pr-price"
                    placeholder="$68"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pr-disc">Discount</Label>
                  <Input
                    id="pr-disc"
                    placeholder="15% OFF"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pr-plat">Platform</Label>
                  <Select
                    id="pr-plat"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="Shopify">Shopify</option>
                    <option value="Amazon">Amazon</option>
                    <option value="TikTok">TikTok</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="pr-market">Target Market</Label>
                <Input
                  id="pr-market"
                  value={targetMarket}
                  onChange={(e) => setTargetMarket(e.target.value)}
                  placeholder="Wellness & specialty tea enthusiasts"
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="pr-img">Product Photo (optional)</Label>
                <Input
                  id="pr-img"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUpload}
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={generateVisual}
                  onChange={(e) => setGenerateVisual(e.target.checked)}
                />
                Generate product lifestyle image (+5 credits)
              </label>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate Product Kit
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Marketing Kit Output</CardTitle>
            <CardDescription>Sales copy, headline, and lifestyle visual</CardDescription>
          </CardHeader>
          <CardContent>
            {campaign ? (
              <div className="space-y-4">
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt={campaign.marketingHeadline}
                    className="max-h-72 w-full rounded-2xl border border-[var(--border-subtle)] object-cover"
                  />
                )}
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="magenta">Marketing Headline</Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `${campaign.marketingHeadline}\n\n${campaign.productDescription}\n\n${campaign.salesCaption}`
                        );
                        toast.success("Product kit copied!");
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy All
                    </Button>
                  </div>
                  <h3 className="text-lg font-bold">{campaign.marketingHeadline}</h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {campaign.productDescription}
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-1">
                    <p className="text-xs font-semibold text-cyan-400">Sales Caption</p>
                    <p className="text-xs text-[var(--text-secondary)]">{campaign.salesCaption}</p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-1">
                    <p className="text-xs font-semibold text-pink-400">Ad Copy</p>
                    <p className="text-xs text-[var(--text-secondary)]">{campaign.adCopy}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center space-y-2">
                <Package className="h-8 w-8 text-violet-400" />
                <p className="font-medium">No product kit generated yet</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Enter your product details and generate a full marketing kit.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
