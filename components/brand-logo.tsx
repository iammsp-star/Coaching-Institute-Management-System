"use client";

import { monogram } from "@/lib/color";
import { useBranding } from "@/components/branding-provider";

type Props = {
  size?: number;
  className?: string;
};

/** Renders the institute logo, or an auto monogram badge when none is set. */
export function BrandLogo({ size = 48, className = "" }: Props) {
  const { branding } = useBranding();
  const initials = monogram(branding.coachingName);

  if (branding.logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={branding.logoUrl}
        alt={branding.coachingName}
        width={size}
        height={size}
        className={`rounded-card object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-card font-bold text-primary-foreground ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: "var(--brand-primary)",
        fontSize: size * 0.4,
      }}
      aria-hidden
    >
      {initials}
    </div>
  );
}