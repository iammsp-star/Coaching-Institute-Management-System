"use client";

import { BrandingStudio } from "@/components/branding-studio";

export default function BrandingPage() {
  return (
    <main className="min-h-dvh pb-16">
      <header className="sticky top-0 z-10 border-b bg-surface/80 backdrop-blur px-4 py-3">
        <h1 className="text-lg font-bold">Apna App Sajao</h1>
        <p className="text-xs text-muted">Branding &amp; Theme Studio</p>
      </header>
      <div className="mx-auto max-w-md px-4 py-5 lg:max-w-2xl">
        <BrandingStudio />
      </div>
    </main>
  );
}