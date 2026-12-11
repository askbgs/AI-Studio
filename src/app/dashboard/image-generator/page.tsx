"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Copy,
  Download,
  Heart,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Modal } from "@/components/ui/modal";
import { IMAGE_MODELS, DEFAULT_IMAGE_MODEL, getImageModelCredits, getImageModelEta } from "@/lib/ai/image-models";
import { useSimulatedProgress, progressStage } from "@/hooks/use-simulated-progress";
import { GenerationProgress } from "@/components/generation-progress";

const STYLES = [
  "Photorealistic",
  "Cinematic",
  "Anime",
  "3D Render",
  "Digital Art",
  "Illustration",
  "Fantasy",
  "Minimalist",
  "Product Photography",
  "Luxury Advertisement",
  "Watercolor",
  "Architecture",
  "Travel Photography",
  "Food Photography",
  "Portrait",
  "Fashion Photography",
];

const ASPECT_RATIOS = ["1:1", "4:5", "3:2", "16:9", "9:16"] as const;

const MODELS = IMAGE_MODELS.map((m) => ({
  key: m.key,
  label: `${m.label} (${m.credits} credits)`,
}));

interface GeneratedAsset {
  id: string;
  storageUrl: string;
  thumbnailUrl?: string | null;
}

interface GenerationRecord {
  id: string;
  prompt: string;
  enhancedPrompt?: string | null;
  model: string;
  status: string;
  assets: GeneratedAsset[];
  isFavorited?: boolean;
}

function ImageGeneratorWorkspace() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [model, setModel] = useState(DEFAULT_IMAGE_MODEL);
  const [style, setStyle] = useState("Photorealistic");
  const [aspectRatio, setAspectRatio] = useState<(typeof ASPECT_RATIOS)[number]>("1:1");
  const [resolution, setResolution] = useState("1K");
  const [numberOfImages, setNumberOfImages] = useState(1);
  const [creativity, setCreativity] = useState(70);
  const [seed, setSeed] = useState("");
  const [referenceImageUrl, setReferenceImageUrl] = useState("");

  const [enhancing, setEnhancing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [progressFinished, setProgressFinished] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<GenerationRecord | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const progress = useSimulatedProgress(generating, getImageModelEta(model), progressFinished);

  useEffect(() => {
    const p = searchParams.get("prompt");
    const s = searchParams.get("style");
    const ar = searchParams.get("aspectRatio");
    if (p) setPrompt(p);
    if (s && STYLES.includes(s)) setStyle(s);
    if (ar && (ASPECT_RATIOS as readonly string[]).includes(ar)) {
      setAspectRatio(ar as (typeof ASPECT_RATIOS)[number]);
    }
  }, [searchParams]);

  const handleUploadRef = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Upload failed");
        return;
      }
      setReferenceImageUrl(data.url);
      toast.success("Reference image uploaded.");
    } catch {
      toast.error("Failed to upload reference image.");
    } finally {
      setUploading(false);
    }
  };

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) {
      toast.error("Enter a basic prompt first.");
      return;
    }
    setEnhancing(true);
    try {
      const res = await fetch("/api/prompts/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          mode: "image",
          style,
          tone: "Professional",
          length: "balanced",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to enhance prompt");
        return;
      }
      setPrompt(data.enhancedPrompt);
      toast.success("Prompt enhanced with Gemini!");
      router.refresh();
    } catch {
      toast.error("Prompt enhancement failed.");
    } finally {
      setEnhancing(false);
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) {
      toast.error("Please enter a prompt.");
      return;
    }

    setGenerating(true);
    setProgressFinished(false);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/generations/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          negativePrompt: negativePrompt || undefined,
          model,
          style,
          aspectRatio,
          resolution,
          numberOfImages,
          creativity,
          seed: seed ? Number(seed) : undefined,
          referenceImageUrl: referenceImageUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Image generation failed.");
        toast.error(data.error || "Image generation failed.");
        return;
      }
      // Show 100% briefly before revealing the image
      setProgressFinished(true);
      await new Promise((resolve) => setTimeout(resolve, 500));
      setCurrentResult({ ...data.generation, isFavorited: false });
      toast.success("Images generated and saved to My Creations!");
      router.refresh();
    } catch {
      setErrorMsg("Network error while generating image.");
      toast.error("Network error while generating image.");
    } finally {
      setGenerating(false);
      setProgressFinished(false);
    }
  };

  const handleFavorite = async () => {
    if (!currentResult) return;
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ generationId: currentResult.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setCurrentResult({ ...currentResult, isFavorited: data.favorited });
      toast.success(data.favorited ? "Saved to Favorites" : "Removed from Favorites");
    }
  };

  const handleDelete = async () => {
    if (!currentResult) return;
    const res = await fetch(`/api/generations/${currentResult.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCurrentResult(null);
      toast.success("Generation deleted.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ImageIcon className="h-6 w-6 text-cyan-400" />
            AI Image Generator
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Create studio-grade visuals with style presets, aspect ratios, and Gemini prompt enhancement.
          </p>
        </div>
        <Badge variant="cyan">
          Est. Cost: {getImageModelCredits(model) * numberOfImages} credits
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Panel */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Generation Controls</CardTitle>
            <CardDescription>Configure your prompt, model, and visual style</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="img-prompt">Prompt</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleEnhancePrompt}
                    disabled={enhancing}
                    className="text-cyan-400"
                  >
                    {enhancing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="h-3.5 w-3.5" />
                    )}
                    Enhance with Gemini
                  </Button>
                </div>
                <Textarea
                  id="img-prompt"
                  rows={4}
                  placeholder="Describe the subject, lighting, mood, camera angle, and details..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="img-neg">Negative Prompt (optional)</Label>
                <Input
                  id="img-neg"
                  placeholder="blurry, distorted hands, watermark, low contrast"
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="img-model">AI Model</Label>
                  <Select
                    id="img-model"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  >
                    {MODELS.map((m) => (
                      <option key={m.key} value={m.key}>
                        {m.label}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="img-style">Style</Label>
                  <Select
                    id="img-style"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                  >
                    {STYLES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Aspect Ratio</Label>
                <div className="grid grid-cols-5 gap-2">
                  {ASPECT_RATIOS.map((ar) => (
                    <button
                      key={ar}
                      type="button"
                      onClick={() => setAspectRatio(ar)}
                      className={`rounded-xl border py-2 text-xs font-medium transition-colors cursor-pointer ${
                        aspectRatio === ar
                          ? "border-cyan-400 bg-cyan-500/15 text-cyan-300"
                          : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      {ar}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="img-res">Resolution</Label>
                  <Select
                    id="img-res"
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                  >
                    <option value="1K">1K</option>
                    <option value="HD">HD</option>
                    <option value="2K">2K</option>
                    <option value="4K">4K</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="img-count">Images</Label>
                  <Select
                    id="img-count"
                    value={numberOfImages}
                    onChange={(e) => setNumberOfImages(Number(e.target.value))}
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                    <option value={4}>4</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="img-seed">Seed</Label>
                  <Input
                    id="img-seed"
                    type="number"
                    placeholder="Random"
                    value={seed}
                    onChange={(e) => setSeed(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <Label htmlFor="img-creativity">Creativity Level</Label>
                  <span className="font-mono text-cyan-400">{creativity}%</span>
                </div>
                <input
                  id="img-creativity"
                  type="range"
                  min={0}
                  max={100}
                  value={creativity}
                  onChange={(e) => setCreativity(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="img-ref">Reference Image (optional)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="img-ref"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleUploadRef}
                    disabled={uploading}
                    className="text-xs"
                  />
                  {uploading && <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />}
                </div>
                {referenceImageUrl && (
                  <p className="text-xs text-emerald-400 inline-flex items-center gap-1">
                    <Upload className="h-3 w-3" /> Reference attached
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={generating}>
                {generating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {generating ? `Generating... ${progress}%` : "Generate Images"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Output Canvas */}
        <Card className="lg:col-span-7 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Studio Output</CardTitle>
              <CardDescription>
                {generating
                  ? `Status: ${progressStage(progress)} ${progress}%`
                  : currentResult
                  ? `Status: ${currentResult.status}`
                  : "Generated images will appear here"}
              </CardDescription>
            </div>
            {currentResult && (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleGenerate()}
                  disabled={generating}
                >
                  <RefreshCw className="h-4 w-4" />
                  Regenerate
                </Button>
                <Button variant="ghost" size="sm" onClick={handleFavorite}>
                  <Heart
                    className={`h-4 w-4 ${
                      currentResult.isFavorited ? "fill-pink-500 text-pink-500" : ""
                    }`}
                  />
                </Button>
                <Button variant="ghost" size="sm" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4 text-rose-400" />
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="flex-1">
            {generating ? (
              <GenerationProgress
                progress={progress}
                count={numberOfImages}
                aspectRatio={aspectRatio}
              />
            ) : errorMsg ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200 space-y-2">
                <p className="font-semibold">Generation Unavailable / Failed</p>
                <p>{errorMsg}</p>
                <p className="text-xs text-rose-300/80">
                  Any reserved credits have been automatically refunded to your wallet.
                </p>
              </div>
            ) : currentResult && currentResult.assets.length > 0 ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {currentResult.assets.map((asset) => (
                    <div
                      key={asset.id}
                      className="group relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                    >
                      <img
                        src={asset.storageUrl}
                        alt={currentResult.prompt}
                        className="w-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-1.5 bg-gradient-to-t from-black/80 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="icon"
                          variant="secondary"
                          onClick={() => setPreviewUrl(asset.storageUrl)}
                          aria-label="Full-screen preview"
                        >
                          <Maximize2 className="h-4 w-4" />
                        </Button>
                        <a
                          href={asset.storageUrl}
                          download={`ai-studio-${asset.id}.png`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:bg-white/10"
                          aria-label="Download image"
                        >
                          <Download className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
                  <span className="truncate text-[var(--text-secondary)]">
                    {currentResult.prompt}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(currentResult.prompt);
                      toast.success("Prompt copied");
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center space-y-3">
                <ImageIcon className="h-10 w-10 text-indigo-400" />
                <p className="font-medium">Ready to generate</p>
                <p className="max-w-sm text-xs text-[var(--text-secondary)]">
                  Enter your prompt on the left, optionally enhance it with Gemini, and click
                  Generate Images.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={Boolean(previewUrl)}
        onClose={() => setPreviewUrl(null)}
        title="Full-Screen Image Preview"
      >
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Full screen preview"
            className="mx-auto max-h-[75dvh] rounded-xl object-contain"
          />
        )}
      </Modal>
    </div>
  );
}

export default function ImageGeneratorPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
      <ImageGeneratorWorkspace />
    </Suspense>
  );
}
