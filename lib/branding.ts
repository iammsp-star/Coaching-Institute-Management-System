export type AppearanceMode = "light" | "dark" | "auto";
export type CardStyle = "soft" | "minimal" | "classic";

export type BrandingConfig = {
  coachingName: string;
  tagline: string;
  logoUrl: string | null;
  primaryColor: string;
  mode: AppearanceMode;
  cardStyle: CardStyle;
};

export const DEFAULT_BRANDING: BrandingConfig = {
  coachingName: "Aapki Coaching",
  tagline: "Offline se Online",
  logoUrl: null,
  primaryColor: "#4f46e5",
  mode: "light",
  cardStyle: "soft",
};

export const COLOR_PRESETS: { name: string; hex: string }[] = [
  { name: "Royal Blue", hex: "#4f46e5" },
  { name: "Emerald Green", hex: "#059669" },
  { name: "Deep Saffron", hex: "#ea580c" },
  { name: "Crimson", hex: "#dc2626" },
  { name: "Indigo", hex: "#4338ca" },
  { name: "Teal", hex: "#0d9488" },
  { name: "Rose", hex: "#e11d48" },
  { name: "Slate", hex: "#334155" },
];

/**
 * Data access contract. Local implementation now; a Supabase-backed
 * implementation can be dropped in later without touching the UI.
 */
export interface BrandingRepository {
  get(): Promise<BrandingConfig>;
  save(config: BrandingConfig): Promise<BrandingConfig>;
}

const STORAGE_KEY = "ci_branding_v1";

export class LocalBrandingRepository implements BrandingRepository {
  async get(): Promise<BrandingConfig> {
    if (typeof window === "undefined") return { ...DEFAULT_BRANDING };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_BRANDING };
      const parsed = JSON.parse(raw) as Partial<BrandingConfig>;
      return { ...DEFAULT_BRANDING, ...parsed };
    } catch {
      return { ...DEFAULT_BRANDING };
    }
  }

  async save(config: BrandingConfig): Promise<BrandingConfig> {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    }
    return config;
  }
}

export const brandingRepository: BrandingRepository =
  new LocalBrandingRepository();