"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  BrandingConfig,
  DEFAULT_BRANDING,
  brandingRepository,
} from "@/lib/branding";
import { buildPalette } from "@/lib/color";

type BrandingContextValue = {
  branding: BrandingConfig;
  /** Live, unsaved draft used by the Branding Studio preview. */
  preview: BrandingConfig | null;
  setPreview: (config: BrandingConfig | null) => void;
  save: (config: BrandingConfig) => Promise<void>;
  reset: () => void;
};

const BrandingContext = createContext<BrandingContextValue | null>(null);

function applyBranding(config: BrandingConfig) {
  const root = document.documentElement;
  const palette = buildPalette(config.primaryColor);
  for (const [key, value] of Object.entries(palette)) {
    root.style.setProperty(`--brand-${key}`, value);
  }
  root.dataset.cardStyle = config.cardStyle;
}

function applyMode(mode: BrandingConfig["mode"]) {
  const root = document.documentElement;
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = mode === "dark" || (mode === "auto" && prefersDark);
  root.classList.toggle("dark", dark);
}

export function BrandingProvider({ children }: { children: React.ReactNode }) {
  const [branding, setBranding] = useState<BrandingConfig>(DEFAULT_BRANDING);
  const [preview, setPreview] = useState<BrandingConfig | null>(null);

  useEffect(() => {
    let alive = true;
    brandingRepository.get().then((cfg) => {
      if (alive) setBranding(cfg);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Apply saved branding + mode to the DOM.
  useEffect(() => {
    applyBranding(branding);
    applyMode(branding.mode);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (branding.mode === "auto") applyMode("auto");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [branding]);

  // Live preview overrides the DOM without persisting.
  useEffect(() => {
    if (preview) {
      applyBranding(preview);
      applyMode(preview.mode);
    } else {
      applyBranding(branding);
      applyMode(branding.mode);
    }
  }, [preview, branding]);

  const save = useCallback(async (config: BrandingConfig) => {
    const next = await brandingRepository.save(config);
    setBranding(next);
    setPreview(null);
  }, []);

  const reset = useCallback(() => setPreview(null), []);

  const value = useMemo(
    () => ({ branding, preview, setPreview, save, reset }),
    [branding, preview, save, reset]
  );

  return (
    <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>
  );
}

export function useBranding() {
  const ctx = useContext(BrandingContext);
  if (!ctx) throw new Error("useBranding must be used within BrandingProvider");
  return ctx;
}