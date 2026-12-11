"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clapperboard,
  Image as ImageIcon,
  Layers,
  Megaphone,
  Package,
  Share2,
  ShieldCheck,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const FEATURES = [
  {
    icon: ImageIcon,
    title: "AI Image Generator",
    desc: "Photorealistic, 3D, anime, and luxury product visuals with aspect ratio, style, and seed control.",
    accent: "from-cyan-400 to-indigo-500",
  },
  {
    icon: Clapperboard,
    title: "AI Video Generator",
    desc: "Text-to-video and image-to-video with camera movement presets, motion control, and async status tracking.",
    accent: "from-purple-500 to-pink-500",
  },
  {
    icon: Layers,
    title: "AI Poster Maker",
    desc: "Campaign posters with AI copywriting, brand color palettes, and editable text-overlay precision.",
    accent: "from-indigo-500 to-cyan-400",
  },
  {
    icon: Megaphone,
    title: "AI Ad Creator",
    desc: "Platform-tuned headlines, primary copy, CTAs, hashtags, and ad creatives in one click.",
    accent: "from-pink-500 to-amber-400",
  },
  {
    icon: Share2,
    title: "Social Media Studio",
    desc: "Multi-language captions, content calendar drafts, and platform packages for 7 major networks.",
    accent: "from-emerald-400 to-cyan-500",
  },
  {
    icon: Package,
    title: "Product Marketing Studio",
    desc: "Transform product photos into lifestyle scenes, promotional posters, and high-converting sales copy.",
    accent: "from-violet-500 to-fuchsia-500",
  },
];

const FAQS = [
  {
    q: "How does the credit system work?",
    a: "Every new account starts with 100 free credits. Prompt enhancement and copywriting cost 1 credit, image generation costs 3–6 credits depending on the model, and video generation uses 15–25 credits. Credits are only charged when the AI provider accepts your request, and failed jobs are automatically refunded.",
  },
  {
    q: "Which AI models power AI Creative Studio?",
    a: "Our provider abstraction layer integrates Google Gemini for prompt engineering & copywriting, Google Imagen & OpenAI for high-resolution image synthesis, and Google Veo for video generation — configurable without touching the UI.",
  },
  {
    q: "Can I edit text on AI-generated posters?",
    a: "Yes. Our AI Poster Maker includes an interactive editable text-overlay workflow so headlines, CTAs, pricing, and contact details stay 100% crisp and typo-free.",
  },
  {
    q: "Are my generated assets private?",
    a: "Yes. Every generation, prompt, and asset is scoped strictly to your authenticated account with server-side ownership checks.",
  },
];

export function LandingPage({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] studio-mesh-bg">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <BrandLogo />
          <nav className="hidden items-center gap-7 text-sm text-[var(--text-secondary)] md:flex">
            <a href="#tools" className="hover:text-[var(--text-primary)] transition-colors">
              AI Tools
            </a>
            <a href="#showcase" className="hover:text-[var(--text-primary)] transition-colors">
              Showcase
            </a>
            <a href="#how-it-works" className="hover:text-[var(--text-primary)] transition-colors">
              How It Works
            </a>
            <a href="#pricing" className="hover:text-[var(--text-primary)] transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-[var(--text-primary)] transition-colors">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {isLoggedIn ? (
              <Link href="/dashboard">
                <Button size="sm">
                  Open Studio
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden sm:inline-flex">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Start Creating</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6 lg:col-span-6"
          >
            <Badge variant="cyan" className="px-3 py-1 text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              AI Creative Studio — Next-Gen Content Platform
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-6xl leading-[1.08]">
              Create Anything{" "}
              <span className="studio-gradient-text">with AI</span>
            </h1>
            <p className="max-w-xl text-lg text-[var(--text-secondary)] leading-relaxed">
              Turn your imagination into stunning images, videos, advertisements,
              posters, and social media content in seconds.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href={isLoggedIn ? "/dashboard" : "/register"}>
                <Button size="lg" className="px-7">
                  Start Creating
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#tools">
                <Button variant="secondary" size="lg" className="px-7">
                  Explore AI Tools
                </Button>
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-cyan-400" /> 100 free credits on signup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-cyan-400" /> Multi-model Gemini, Imagen &amp; Veo
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-cyan-400" /> Commercial-ready assets
              </span>
            </div>
          </motion.div>

          {/* Futuristic AI Creative Workspace Hero Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="studio-glow-border rounded-3xl p-4 shadow-2xl shadow-indigo-500/20">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>
                <span className="text-xs font-mono text-[var(--text-muted)]">
                  studio.workspace / live-preview
                </span>
                <Badge variant="default">AI Active</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-br from-indigo-950/90 via-[#0d1433] to-cyan-950/80 p-4">
                  <div className="flex items-center justify-between text-xs text-cyan-300 mb-2">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Wand2 className="h-3.5 w-3.5" /> Prompt Engine
                    </span>
                    <span className="text-[var(--text-muted)]">Gemini 2.5 + Imagen 4</span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    &ldquo;Futuristic luxury smartwatch floating over obsidian water, volumetric cyan &amp; magenta studio rim lighting, 8k commercial photography&rdquo;
                  </p>
                </div>
                <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <img
                    src="/samples/template-product.svg"
                    alt="Generated luxury product ad"
                    className="h-36 w-full object-cover"
                  />
                  <div className="p-2.5 flex items-center justify-between text-xs">
                    <span className="font-medium">Product Ad</span>
                    <span className="text-cyan-400">4:5</span>
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <img
                    src="/samples/template-event.svg"
                    alt="Generated event poster"
                    className="h-36 w-full object-cover"
                  />
                  <div className="p-2.5 flex items-center justify-between text-xs">
                    <span className="font-medium">Video &amp; Poster</span>
                    <span className="text-pink-400">Veo 3.0</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 1. AI-powered creative generation */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Unified Multimodal Engine
          </p>
          <h2 className="text-2xl font-bold sm:text-3xl">
            One Studio for Every Creative &amp; Marketing Workflow
          </h2>
          <p className="mx-auto max-w-2xl text-sm text-[var(--text-secondary)]">
            Stop juggling disconnected tools. Generate studio visuals, cinematic videos,
            conversion-focused ad copy, and ready-to-publish social campaigns from a single
            workspace backed by real database history and credit transparency.
          </p>
        </div>
      </section>

      {/* 2. Features & Capabilities */}
      <section id="tools" className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-12">
          <div className="text-center space-y-3">
            <Badge variant="default">6 Specialized Studios</Badge>
            <h2 className="text-3xl font-bold sm:text-4xl">
              Features &amp; Capabilities
            </h2>
            <p className="mx-auto max-w-2xl text-[var(--text-secondary)]">
              Purpose-built workspaces for creators, marketers, e-commerce brands, and agencies.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="studio-glow-border rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1"
                >
                  <div
                    className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-lg`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Image Generation Showcase & 4. Video Generation Showcase */}
      <section id="showcase" className="px-4 py-16 sm:px-6 lg:px-8 bg-[var(--bg-secondary)]/40">
        <div className="mx-auto max-w-7xl space-y-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-4">
              <Badge variant="cyan">Image Generation Showcase</Badge>
              <h2 className="text-3xl font-bold">
                16 Curated Styles, Custom Aspect Ratios &amp; Seed Control
              </h2>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                From photorealistic product shots to anime, 3D renders, architecture, and
                luxury advertisements. Enhance any rough idea with Gemini before generating
                multiple variations.
              </p>
              <Link href="/dashboard/image-generator">
                <Button variant="secondary" className="mt-2">
                  Try Image Generator <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img
                src="/samples/template-fashion.svg"
                alt="Fashion editorial showcase"
                className="rounded-2xl border border-[var(--border-subtle)] object-cover"
              />
              <img
                src="/samples/template-realestate.svg"
                alt="Architectural twilight showcase"
                className="rounded-2xl border border-[var(--border-subtle)] object-cover"
              />
            </div>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="order-2 lg:order-1 grid grid-cols-2 gap-4">
              <img
                src="/samples/template-tourism.svg"
                alt="Video storyboard frame"
                className="rounded-2xl border border-[var(--border-subtle)] object-cover"
              />
              <img
                src="/samples/template-youtube.svg"
                alt="Cinematic video frame"
                className="rounded-2xl border border-[var(--border-subtle)] object-cover"
              />
            </div>
            <div className="order-1 lg:order-2 space-y-4">
              <Badge variant="magenta">Video Generation Showcase</Badge>
              <h2 className="text-3xl font-bold">
                Cinematic Motion with Camera &amp; Intensity Controls
              </h2>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                Direct AI video with Dolly shots, Pan left/right, Zoom, or Cinematic tracking.
                Track queued, processing, and completed jobs asynchronously with automatic credit
                protection.
              </p>
              <Link href="/dashboard/video-generator">
                <Button variant="secondary" className="mt-2">
                  Open Video Studio <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Marketing Content Creation & 6. Social Media Examples */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl grid gap-8 lg:grid-cols-2">
          <div className="studio-glow-border rounded-3xl p-8 space-y-4">
            <Badge variant="default">Marketing Content Creation</Badge>
            <h3 className="text-2xl font-bold">Posters, Ads &amp; Product Promos</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Generate complete campaign kits — visual poster artwork, editable text overlays,
              multiple ad copy variations, CTAs, and product lifestyle photography.
            </p>
            <img
              src="/samples/template-business.svg"
              alt="Marketing campaign example"
              className="rounded-2xl border border-[var(--border-subtle)] w-full h-48 object-cover"
            />
          </div>
          <div className="studio-glow-border rounded-3xl p-8 space-y-4">
            <Badge variant="cyan">Social Media Content Examples</Badge>
            <h3 className="text-2xl font-bold">One-Click Platform Packages</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Tailored captions, trending hashtags, multi-language drafts, and matching visuals
              for Instagram, TikTok, LinkedIn, YouTube, Facebook, X, and WhatsApp.
            </p>
            <img
              src="/samples/template-social.svg"
              alt="Social media creative example"
              className="rounded-2xl border border-[var(--border-subtle)] w-full h-48 object-cover"
            />
          </div>
        </div>
      </section>

      {/* 7. How It Works */}
      <section id="how-it-works" className="border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">How It Works</h2>
            <p className="text-[var(--text-secondary)]">From raw idea to published asset in three steps</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Describe or Pick a Template",
                desc: "Start with a natural language prompt, upload a reference photo, or load one of our curated industry templates.",
              },
              {
                step: "02",
                title: "Enhance & Configure",
                desc: "Use Gemini Prompt Enhancer to enrich lighting, composition, and style, then pick your aspect ratio and model.",
              },
              {
                step: "03",
                title: "Generate, Edit & Export",
                desc: "Download high-res assets, tweak editable poster overlays, favorite your best work, and organize in My Creations.",
              },
            ].map((s) => (
              <div key={s.step} className="studio-glow-border rounded-2xl p-6 space-y-3">
                <span className="font-mono text-2xl font-bold studio-gradient-text">{s.step}</span>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Pricing Plans */}
      <section id="pricing" className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-12">
          <div className="text-center space-y-3">
            <Badge variant="magenta">Transparent Credits</Badge>
            <h2 className="text-3xl font-bold sm:text-4xl">Pricing Plans</h2>
            <p className="text-[var(--text-secondary)]">Start free. Scale as your creative output grows.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                name: "Free Starter",
                price: "$0",
                credits: "100 Credits",
                features: ["All 6 Creative Studios", "Gemini Prompt Enhancer", "Template Library Access", "Personal Creations Gallery"],
                cta: "Start Free",
                highlighted: false,
              },
              {
                name: "Pro Creator",
                price: "$29",
                credits: "1,500 Credits / mo",
                features: ["Priority Image & Video Queue", "High-Resolution 2K/4K Exports", "Multi-Variation Batches", "Commercial Usage License"],
                cta: "Upgrade to Pro",
                highlighted: true,
              },
              {
                name: "Studio Agency",
                price: "$79",
                credits: "5,000 Credits / mo",
                features: ["Highest Credit Efficiency", "All AI Providers & Models", "Campaign & Brand Kits", "Priority Support"],
                cta: "Choose Agency",
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-3xl p-8 flex flex-col justify-between ${
                  plan.highlighted
                    ? "border-2 border-indigo-400 bg-gradient-to-b from-indigo-950/60 to-[var(--bg-surface)] shadow-2xl shadow-indigo-500/20"
                    : "studio-glow-border"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    {plan.highlighted && <Badge variant="cyan">Most Popular</Badge>}
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold">{plan.price}</span>
                    <span className="text-sm text-[var(--text-secondary)]">/ month</span>
                  </div>
                  <p className="text-sm font-medium text-cyan-400">{plan.credits}</p>
                  <ul className="space-y-2.5 pt-2 text-sm text-[var(--text-secondary)]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-cyan-400 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href={isLoggedIn ? "/dashboard/billing" : "/register"} className="mt-8 block">
                  <Button
                    variant={plan.highlighted ? "default" : "secondary"}
                    className="w-full"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FAQ */}
      <section id="faq" className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
            <p className="text-[var(--text-secondary)]">Everything you need to know about AI Creative Studio</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="studio-glow-border rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left font-medium hover:bg-white/5 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180 text-cyan-400" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Footer */}
      <footer className="border-t border-[var(--border-subtle)] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl grid gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <BrandLogo />
            <p className="max-w-sm text-sm text-[var(--text-secondary)]">
              Create Anything with AI. Production-grade creative generation for images,
              videos, posters, ads, and social media campaigns.
            </p>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Secured with role-based access &amp; atomic credit accounting</span>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <p className="font-semibold">Studios</p>
            <ul className="space-y-1.5 text-[var(--text-secondary)]">
              <li><Link href="/dashboard/image-generator" className="hover:text-[var(--text-primary)]">Image Generator</Link></li>
              <li><Link href="/dashboard/video-generator" className="hover:text-[var(--text-primary)]">Video Generator</Link></li>
              <li><Link href="/dashboard/poster-maker" className="hover:text-[var(--text-primary)]">Poster Maker</Link></li>
              <li><Link href="/dashboard/ad-creator" className="hover:text-[var(--text-primary)]">Ad Creator</Link></li>
            </ul>
          </div>
          <div className="space-y-2 text-sm">
            <p className="font-semibold">Platform</p>
            <ul className="space-y-1.5 text-[var(--text-secondary)]">
              <li><Link href="/dashboard/templates" className="hover:text-[var(--text-primary)]">Templates</Link></li>
              <li><Link href="/dashboard/prompt-enhancer" className="hover:text-[var(--text-primary)]">Prompt Enhancer</Link></li>
              <li><Link href="/login" className="hover:text-[var(--text-primary)]">Sign In</Link></li>
              <li><Link href="/register" className="hover:text-[var(--text-primary)]">Create Account</Link></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-[var(--border-subtle)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <p>&copy; {new Date().getFullYear()} AI Creative Studio. All rights reserved.</p>
          <p className="inline-flex items-center gap-1">
            <Zap className="h-3.5 w-3.5 text-cyan-400" /> Powered by Gemini, Imagen, Veo &amp; OpenAI
          </p>
        </div>
      </footer>
    </div>
  );
}
