import type { Metadata } from "next";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AI Creative Studio — Create Anything with AI",
    template: "%s | AI Creative Studio",
  },
  description:
    "Turn your imagination into stunning images, videos, advertisements, posters, and social media content in seconds.",
  other: {
    "color-scheme": "dark light",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <ThemeProvider>
          {children}
          <Toaster
            position="bottom-right"
            richColors
            theme="dark"
            toastOptions={{
              className:
                "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]",
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
