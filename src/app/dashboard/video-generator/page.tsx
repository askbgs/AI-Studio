"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Clapperboard,
  Download,
  Loader2,
  RefreshCw,
  Sparkles,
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
import { VIDEO_MODELS, DEFAULT_VIDEO_MODEL, getVideoModel, getVideoModelCredits, snapDuration } from "@/lib/ai/video-models";

const CAMERA_MOVEMENTS = [
  "Static",
  "Zoom in",
  "Zoom out",
  "Pan left",
  "Pan right",
  "Dolly shot",
  "Cinematic tracking",
] as const;

interface VideoGeneration {
  id: string;
  status: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED";
  prompt: string;
  errorMessage?: string | null;
  assets: { id: string; storageUrl: string }[];
}

function VideoWorkspace() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState(DEFAULT_VIDEO_MODEL);
  const [duration, setDuration] = useState(6);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">("16:9");
  const [motionIntensity, setMotionIntensity] = useState<"low" | "medium" | "high">("medium");
  const [cameraMovement, setCameraMovement] =
    useState<(typeof CAMERA_MOVEMENTS)[number]>("Cinematic tracking");
  const [style, setStyle] = useState("Cinematic");
  const [quality, setQuality] = useState<"standard" | "high">("standard");
  const [referenceImageUrl, setReferenceImageUrl] = useState("");

  const [enhancing, setEnhancing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [job, setJob] = useState<VideoGeneration | null>(null);

  useEffect(() => {
    const p = searchParams.get("prompt");
    if (p) setPrompt(p);
  }, [searchParams]);

  // Poll asynchronous video job while QUEUED or PROCESSING
  useEffect(() => {
    if (!job || (job.status !== "QUEUED" && job.status !== "PROCESSING")) return;

    const timer = setInterval(async () => {
      const res = await fetch(`/api/generations/video/${job.id}`);
      if (res.ok) {
        const data = await res.json();
        setJob(data.generation);
        if (data.generation.status === "COMPLETED") {
          toast.success("Video generation completed!");
          router.refresh();
        } else if (data.generation.status === "FAILED") {
          toast.error(data.generation.errorMessage || "Video generation failed.");
          router.refresh();
        }
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [job, router]);

  const handleEnhance = async () => {
    if (!prompt.trim()) return;
    setEnhancing(true);
    try {
      const res = await fetch("/api/prompts/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          mode: "video",
          style,
          tone: "Dramatic",
          length: "balanced",
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPrompt(data.enhancedPrompt);
        toast.success("Video prompt enhanced!");
      } else {
        toast.error(data.error || "Unable to enhance prompt");
      }
    } finally {
      setEnhancing(false);
    }
  };

  const handleUploadRef = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    if (res.ok) {
      const data = await res.json();
      setReferenceImageUrl(data.url);
      toast.success("Reference frame attached.");
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) {
      toast.error("Please enter a video prompt.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/generations/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          model,
          duration,
          aspectRatio,
          motionIntensity,
          cameraMovement,
          style,
          quality,
          referenceImageUrl: referenceImageUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Video generation unavailable.");
        toast.error(data.error || "Video generation unavailable.");
        return;
      }
      setJob(data.generation);
      toast.info(`Video job status: ${data.generation.status}`);
      router.refresh();
    } catch {
      setErrorMsg("Network error starting video job.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Clapperboard className="h-6 w-6 text-purple-400" />
            AI Video Generator
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Text-to-video and image-to-video with Veo 3.1, Seedance, Wan and more, with camera &amp; motion controls.
          </p>
        </div>
        <Badge variant="magenta">
          Cost: {getVideoModelCredits(model)} credits
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Video Parameters</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="vid-prompt">Video Prompt</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleEnhance}
                    disabled={enhancing}
                    className="text-cyan-400"
                  >
                    {enhancing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="h-3.5 w-3.5" />
                    )}
                    Enhance
                  </Button>
                </div>
                <Textarea
                  id="vid-prompt"
                  rows={4}
                  placeholder="Slow-motion aerial shot flying through neon-lit cyberpunk rain..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="vid-model">Video Model</Label>
                  <Select
                    id="vid-model"
                    value={model}
                    onChange={(e) => {
                      const next = getVideoModel(e.target.value);
                      setModel(e.target.value);
                      if (next) {
                        setDuration((d) => snapDuration(next, d));
                        if (!next.aspects.includes(aspectRatio)) setAspectRatio(next.aspects[0]);
                      }
                    }}
                  >
                    {VIDEO_MODELS.map((m) => (
                      <option key={m.key} value={m.key}>
                        {m.label} ({m.credits} credits)
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="vid-cam">Camera Movement</Label>
                  <Select
                    id="vid-cam"
                    value={cameraMovement}
                    onChange={(e) =>
                      setCameraMovement(e.target.value as (typeof CAMERA_MOVEMENTS)[number])
                    }
                  >
                    {CAMERA_MOVEMENTS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="vid-ar">Aspect</Label>
                  <Select
                    id="vid-ar"
                    value={aspectRatio}
                    onChange={(e) =>
                      setAspectRatio(e.target.value as "16:9" | "9:16" | "1:1")
                    }
                  >
                    {(getVideoModel(model)?.aspects ?? ["16:9", "9:16", "1:1"]).map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="vid-dur">Duration (s)</Label>
                  <Select
                    id="vid-dur"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                  >
                    {(getVideoModel(model)?.durations ?? [4, 6, 8]).map((d) => (
                      <option key={d} value={d}>
                        {d} sec
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="vid-motion">Motion</Label>
                  <Select
                    id="vid-motion"
                    value={motionIntensity}
                    onChange={(e) =>
                      setMotionIntensity(e.target.value as "low" | "medium" | "high")
                    }
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="vid-style">Video Style</Label>
                  <Input
                    id="vid-style"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="vid-qual">Quality</Label>
                  <Select
                    id="vid-qual"
                    value={quality}
                    onChange={(e) => setQuality(e.target.value as "standard" | "high")}
                  >
                    <option value="standard">Standard</option>
                    <option value="high">High</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="vid-ref">Image-to-Video Reference (optional)</Label>
                <Input
                  id="vid-ref"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUploadRef}
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate Video
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Video Preview &amp; Status</CardTitle>
              <CardDescription>
                {job ? `Current Status: ${job.status}` : "Queued, processing, and completed videos appear here"}
              </CardDescription>
            </div>
            {job && (
              <Badge
                variant={
                  job.status === "COMPLETED"
                    ? "success"
                    : job.status === "FAILED"
                    ? "destructive"
                    : "warning"
                }
              >
                {job.status}
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            {errorMsg ? (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 space-y-2 text-sm text-amber-200">
                <p className="font-semibold flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  Video Provider Unavailable
                </p>
                <p>{errorMsg}</p>
              </div>
            ) : job?.status === "QUEUED" || job?.status === "PROCESSING" ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 text-center space-y-3">
                <Loader2 className="h-10 w-10 animate-spin text-purple-400" />
                <p className="font-semibold">Rendering your AI video ({job.status})...</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Polling provider status automatically every 4 seconds.
                </p>
              </div>
            ) : job?.status === "COMPLETED" && job.assets[0]?.storageUrl ? (
              <div className="space-y-4">
                <video
                  src={job.assets[0].storageUrl}
                  controls
                  className="w-full rounded-2xl border border-[var(--border-subtle)]"
                />
                <div className="flex gap-2">
                  <a
                    href={job.assets[0].storageUrl}
                    download={`ai-video-${job.id}.mp4`}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 text-sm hover:bg-white/5"
                  >
                    <Download className="h-4 w-4" />
                    Download Video
                  </a>
                  <Button variant="secondary" onClick={() => handleGenerate()}>
                    <RefreshCw className="h-4 w-4" />
                    Regenerate
                  </Button>
                </div>
              </div>
            ) : job?.status === "FAILED" ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
                {job.errorMessage || "Video generation failed. Credits were refunded."}
              </div>
            ) : (
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center space-y-2">
                <Clapperboard className="h-10 w-10 text-purple-400" />
                <p className="font-medium">Ready for video synthesis</p>
                <p className="max-w-sm text-xs text-[var(--text-secondary)]">
                  Configure your prompt, camera movement, and aspect ratio on the left.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function VideoGeneratorPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
      <VideoWorkspace />
    </Suspense>
  );
}
