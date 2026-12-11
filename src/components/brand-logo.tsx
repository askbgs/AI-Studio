import Link from "next/link";
import { Sparkles } from "lucide-react";

export function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/30 transition-transform group-hover:scale-105">
        <Sparkles className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
          AI Creative Studio
        </span>
        <span className="text-[10px] font-medium uppercase tracking-widest text-cyan-400">
          Create Anything
        </span>
      </span>
    </Link>
  );
}
