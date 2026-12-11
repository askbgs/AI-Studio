"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Bookmark, Copy, Loader2, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface StructuredPrompt {
  subject: string;
  environment: string;
  composition: string;
  lighting: string;
  cameraAngle: string;
  style: string;
  colorPalette: string;
  details: string;
  qualityGuidance: string;
}

interface SavedPrompt {
  id: string;
  title: string;
  originalPrompt: string;
  enhancedPrompt: string;
  mode: string;
  style?: string | null;
}

export default function PromptEnhancerPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<"image" | "video">("image");
  const [style, setStyle] = useState("Cinematic");
  const [tone, setTone] = useState("Professional");
  const [length, setLength] = useState<"concise" | "balanced" | "detailed">("balanced");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  const [enhancedPrompt, setEnhancedPrompt] = useState("");
  const [structured, setStructured] = useState<StructuredPrompt | null>(null);
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([]);

  const loadSaved = async () => {
    const res = await fetch("/api/prompts/enhance");
    if (res.ok) {
      const data = await res.json();
      setSavedPrompts(data.prompts ?? []);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleEnhance = async (savePrompt = false) => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt to enhance.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/prompts/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          mode,
          style,
          tone,
          length,
          savePrompt,
          title: title || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Enhancement failed");
        return;
      }
      setEnhancedPrompt(data.enhancedPrompt);
      setStructured(data.structured);
      toast.success(savePrompt ? "Enhanced & saved!" : "Prompt enhanced!");
      if (savePrompt) loadSaved();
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
            <Wand2 className="h-6 w-6 text-cyan-400" />
            AI Prompt Enhancer
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Transform simple ideas into structured, studio-grade prompts with Gemini.
          </p>
        </div>
        <Badge variant="cyan">Cost: 1 credit per enhancement</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Input Idea</CardTitle>
            <CardDescription>Choose mode, style, tone, and length</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="pe-prompt">Basic Prompt</Label>
              <Textarea
                id="pe-prompt"
                rows={4}
                placeholder="e.g., A luxury perfume bottle on a dark marble table with water splashes"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="pe-mode">Target Mode</Label>
                <Select
                  id="pe-mode"
                  value={mode}
                  onChange={(e) => setMode(e.target.value as "image" | "video")}
                >
                  <option value="image">Image Prompt</option>
                  <option value="video">Video Prompt</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pe-length">Length</Label>
                <Select
                  id="pe-length"
                  value={length}
                  onChange={(e) =>
                    setLength(e.target.value as "concise" | "balanced" | "detailed")
                  }
                >
                  <option value="concise">Concise</option>
                  <option value="balanced">Balanced</option>
                  <option value="detailed">Detailed</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="pe-style">Creative Style</Label>
                <Select
                  id="pe-style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  <option value="Cinematic">Cinematic</option>
                  <option value="Photorealistic">Photorealistic</option>
                  <option value="Luxury Advertisement">Luxury Advertisement</option>
                  <option value="3D Render">3D Render</option>
                  <option value="Anime">Anime</option>
                  <option value="Minimalist">Minimalist</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pe-tone">Tone</Label>
                <Select
                  id="pe-tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                >
                  <option value="Professional">Professional</option>
                  <option value="Dramatic">Dramatic</option>
                  <option value="Editorial">Editorial</option>
                  <option value="Playful">Playful</option>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pe-title">Save Title (optional)</Label>
              <Input
                id="pe-title"
                placeholder="Luxury Perfume Hero Shot"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => handleEnhance(false)}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Enhance Prompt
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleEnhance(true)}
                disabled={loading}
              >
                <Bookmark className="h-4 w-4" />
                Save
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Enhanced Structured Prompt</CardTitle>
            <CardDescription>
              Ready to copy or send directly to Image or Video Generator
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {enhancedPrompt ? (
              <>
                <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4 space-y-3">
                  <p className="text-sm leading-relaxed">{enhancedPrompt}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        navigator.clipboard.writeText(enhancedPrompt);
                        toast.success("Enhanced prompt copied!");
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy Prompt
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        const target =
                          mode === "video"
                            ? "/dashboard/video-generator"
                            : "/dashboard/image-generator";
                        router.push(
                          `${target}?prompt=${encodeURIComponent(enhancedPrompt)}&style=${encodeURIComponent(style)}`
                        );
                      }}
                    >
                      Generate Directly
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {structured && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {Object.entries(structured).map(([key, val]) => (
                      <div
                        key={key}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
                      >
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                          {key.replace(/([A-Z])/g, " $1")}
                        </p>
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">{val}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center space-y-2">
                <Wand2 className="h-8 w-8 text-indigo-400" />
                <p className="font-medium">No enhanced prompt yet</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Enter a rough idea and click Enhance Prompt to see the full 9-part breakdown.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {savedPrompts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Saved Prompts</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {savedPrompts.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm">{item.title}</p>
                  <Badge variant="outline">{item.mode}</Badge>
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-3">
                  {item.enhancedPrompt}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
