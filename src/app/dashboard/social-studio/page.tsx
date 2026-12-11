"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Copy, Loader2, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const PLATFORMS = [
  "Instagram",
  "Facebook",
  "TikTok",
  "LinkedIn",
  "YouTube",
  "X",
  "WhatsApp",
];

interface SocialPackage {
  mainCaption: string;
  captionVariations: string[];
  hashtags: string[];
  formatRecommendation: string;
  calendarDraft: { day: string; pillar: string; hook: string }[];
  visualPrompt: string;
}

export default function SocialStudioPage() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [tone, setTone] = useState("Engaging & Modern");
  const [language, setLanguage] = useState("English");
  const [generateImage, setGenerateImage] = useState(true);
  const [loading, setLoading] = useState(false);

  const [socialPackage, setSocialPackage] = useState<SocialPackage | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/studios/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          platform,
          tone,
          language,
          includeCalendarDraft: true,
          generateImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Generation failed.");
        return;
      }
      setSocialPackage(data.socialPackage);
      setImageUrl(data.imageUrl || null);
      toast.success("Social media package ready!");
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
            <Share2 className="h-6 w-6 text-emerald-400" />
            Social Media Studio
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            One-click captions, hashtags, multi-language posts, calendar drafts, and visuals.
          </p>
        </div>
        <Badge variant="cyan">Cost: {generateImage ? 6 : 1} credits</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Post Package Setup</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="sm-topic">Topic or Campaign Idea</Label>
                <Textarea
                  id="sm-topic"
                  rows={4}
                  placeholder="Announcing our eco-friendly minimalist desk organizer collection..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="sm-platform">Platform</Label>
                  <Select
                    id="sm-platform"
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
                <div className="space-y-1.5">
                  <Label htmlFor="sm-lang">Language</Label>
                  <Input
                    id="sm-lang"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sm-tone">Voice &amp; Tone</Label>
                <Input
                  id="sm-tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={generateImage}
                  onChange={(e) => setGenerateImage(e.target.checked)}
                />
                Generate matching social post image (+5 credits)
              </label>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate Post Package
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Platform Package Output</CardTitle>
            <CardDescription>Captions, hashtags, and 3-day calendar draft</CardDescription>
          </CardHeader>
          <CardContent>
            {socialPackage ? (
              <div className="space-y-5">
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Social media creative"
                    className="max-h-72 w-full rounded-2xl border border-[var(--border-subtle)] object-cover"
                  />
                )}
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="cyan">{socialPackage.formatRecommendation}</Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `${socialPackage.mainCaption}\n\n${socialPackage.hashtags.join(" ")}`
                        );
                        toast.success("Caption & hashtags copied!");
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </Button>
                  </div>
                  <p className="text-sm whitespace-pre-line">{socialPackage.mainCaption}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {socialPackage.hashtags?.map((h) => (
                      <Badge key={h} variant="outline">
                        {h}
                      </Badge>
                    ))}
                  </div>
                </div>

                {socialPackage.captionVariations?.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase text-[var(--text-muted)]">
                      Caption Variations
                    </p>
                    <div className="grid gap-2">
                      {socialPackage.captionVariations.map((c, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-secondary)]"
                        >
                          {c}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {socialPackage.calendarDraft?.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                      Content Calendar Draft
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {socialPackage.calendarDraft.map((item, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1"
                        >
                          <p className="text-xs font-bold text-cyan-400">{item.day}</p>
                          <p className="text-xs font-medium">{item.pillar}</p>
                          <p className="text-[11px] text-[var(--text-secondary)]">{item.hook}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center space-y-2">
                <Share2 className="h-8 w-8 text-emerald-400" />
                <p className="font-medium">No social package generated yet</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Pick a platform and topic to generate your post package.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
